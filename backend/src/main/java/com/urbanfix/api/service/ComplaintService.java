
package com.urbanfix.api.service;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.urbanfix.api.dto.*;
import com.urbanfix.api.entity.*;
import com.urbanfix.api.repository.*;

@Service
@Transactional
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final ComplaintHistoryRepository historyRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final WardRepository wardRepository;
    private final SlaRuleRepository slaRuleRepository;

    private final GeometryFactory geometryFactory =
        new GeometryFactory(new PrecisionModel(), 4326);

    public ComplaintService(
        ComplaintRepository complaintRepository,
        ComplaintHistoryRepository historyRepository,
        CategoryRepository categoryRepository,
        UserRepository userRepository,
        WardRepository wardRepository,
        SlaRuleRepository slaRuleRepository
    ) {
        this.complaintRepository = complaintRepository;
        this.historyRepository = historyRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.wardRepository = wardRepository;
        this.slaRuleRepository = slaRuleRepository;
    }

    public ComplaintResponse createComplaint(
        CreateComplaintRequest request, UUID citizenId
    ) {
        String severity = request.severity() == null
            ? "MEDIUM" : request.severity().toUpperCase();

        if (!Set.of("LOW", "MEDIUM", "HIGH", "CRITICAL").contains(severity)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Invalid severity"
            );
        }

        if ((request.latitude() == null) != (request.longitude() == null)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Latitude and longitude must be supplied together"
            );
        }

        if (request.latitude() != null &&
            (request.latitude() < -90 || request.latitude() > 90 ||
             request.longitude() < -180 || request.longitude() > 180)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Invalid coordinates"
            );
        }

        Category category = categoryRepository.findById(request.categoryId())
            .filter(Category::getIsActive)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Active category not found"
            ));

        User citizen = userRepository.findById(citizenId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Citizen not found"
            ));

        Ward ward = null;
        if (request.wardId() != null) {
            ward = wardRepository.findById(request.wardId())
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Ward not found"
                ));
        }

        SlaRule slaRule = slaRuleRepository
            .findByCategoryIdAndSeverity(category.getId(), severity)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "SLA rule not found for category and severity"
            ));

        Complaint complaint = new Complaint();
        complaint.setTitle(request.title().trim());
        complaint.setDescription(request.description().trim());
        complaint.setCategory(category);
        complaint.setSubmittedBy(citizen);
        complaint.setWard(ward);
        complaint.setAddress(request.address());
        complaint.setSeverity(severity);
        complaint.setPriority(priorityFor(severity));
        complaint.setSlaDueAt(
            OffsetDateTime.now().plusMinutes(
                slaRule.getResolutionTimeMinutes()
            )
        );
        complaint.setUpdatedAt(OffsetDateTime.now());

        if (request.latitude() != null) {
            Point point = geometryFactory.createPoint(
                new Coordinate(request.longitude(), request.latitude())
            );
            complaint.setLocation(point);
        }

        Complaint saved = complaintRepository.save(complaint);

        ComplaintHistory history = new ComplaintHistory();
        history.setComplaint(saved);
        history.setChangedBy(citizen);
        history.setOldStatus(null);
        history.setNewStatus("SUBMITTED");
        history.setNote("Complaint submitted");

        historyRepository.save(history);

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public ComplaintResponse getComplaint(UUID id) {
        Complaint complaint = complaintRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Complaint not found"
            ));

        return toResponse(complaint);
    }

    public void attachPhoto(UUID id, String filename) {
        Complaint complaint = complaintRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Complaint not found"
            ));

        complaint.setPhotoPath(filename);
        complaintRepository.save(complaint);
    }

    @Transactional(readOnly = true)
    public String getPhotoPath(UUID id) {
        Complaint complaint = complaintRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Complaint not found"
            ));

        if (complaint.getPhotoPath() == null) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "No photo attached to this complaint"
            );
        }

        return complaint.getPhotoPath();
    }

    @Transactional(readOnly = true)
    public List<ComplaintResponse> getComplaintsByCitizen(UUID citizenId) {
        return complaintRepository
            .findBySubmittedByIdOrderByCreatedAtDesc(citizenId)
            .stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ComplaintResponse> getComplaintsByStatus(String status) {
        String normalized = status.toUpperCase();

        if (!Set.of(
            "SUBMITTED", "UNDER_REVIEW", "ASSIGNED",
            "IN_PROGRESS", "RESOLVED", "REJECTED", "REOPENED"
        ).contains(normalized)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Invalid complaint status"
            );
        }

        return complaintRepository
            .findByStatusOrderByCreatedAtDesc(normalized)
            .stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public org.springframework.data.domain.Page<ComplaintResponse>
        getWardComplaintQueue(Short wardId, String status, int page, int size) {

        if (wardId == null || !wardRepository.existsById(wardId)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Ward not found"
            );
        }

        String normalized = status.toUpperCase();

        if (!Set.of(
            "SUBMITTED", "UNDER_REVIEW", "ASSIGNED",
            "IN_PROGRESS", "RESOLVED", "REJECTED", "REOPENED"
        ).contains(normalized)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Invalid complaint status"
            );
        }

        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid page or size (size must be 1-100)"
            );
        }

        var pageable = org.springframework.data.domain.PageRequest.of(
            page, size,
            org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Order.asc("priority"),
                org.springframework.data.domain.Sort.Order.desc("createdAt")
            )
        );

        return complaintRepository
            .findByWardIdAndStatus(wardId, normalized, pageable)
            .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public org.springframework.data.domain.Page<ComplaintResponse>
        getComplaintQueue(String status, int page, int size) {

        String normalized = status.toUpperCase();

        if (!Set.of(
            "SUBMITTED", "UNDER_REVIEW", "ASSIGNED",
            "IN_PROGRESS", "RESOLVED", "REJECTED", "REOPENED"
        ).contains(normalized)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Invalid complaint status"
            );
        }

        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid page or size (size must be 1-100)"
            );
        }

        var pageable = org.springframework.data.domain.PageRequest.of(
            page, size,
            org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Order.asc("priority"),
                org.springframework.data.domain.Sort.Order.desc("createdAt")
            )
        );

        return complaintRepository
            .findByStatus(normalized, pageable)
            .map(this::toResponse);
    }

    public ComplaintResponse updateStatus(
        UUID complaintId,
        UpdateComplaintStatusRequest request,
        UUID changedById
    ) {
        Complaint complaint = complaintRepository.findById(complaintId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Complaint not found"
            ));

        User changedBy = userRepository.findById(changedById)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "User not found"
            ));

        String oldStatus = complaint.getStatus();
        String newStatus = request.status().toUpperCase();

        if (!isValidTransition(oldStatus, newStatus)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid status transition: " + oldStatus + " to " + newStatus
            );
        }

        complaint.setStatus(newStatus);
        complaint.setUpdatedAt(OffsetDateTime.now());

        if ("RESOLVED".equals(newStatus)) {
            complaint.setResolvedAt(OffsetDateTime.now());
        } else if ("REOPENED".equals(newStatus)) {
            complaint.setResolvedAt(null);
        }

        Complaint saved = complaintRepository.save(complaint);

        ComplaintHistory history = new ComplaintHistory();
        history.setComplaint(saved);
        history.setChangedBy(changedBy);
        history.setOldStatus(oldStatus);
        history.setNewStatus(newStatus);
        history.setNote(request.note());

        historyRepository.save(history);

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ComplaintHistoryResponse> getHistory(UUID complaintId) {
        if (!complaintRepository.existsById(complaintId)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Complaint not found"
            );
        }

        return historyRepository
            .findByComplaintIdOrderByChangedAtAsc(complaintId)
            .stream()
            .map(h -> new ComplaintHistoryResponse(
                h.getId(),
                h.getOldStatus(),
                h.getNewStatus(),
                h.getNote(),
                h.getChangedAt()
            ))
            .toList();
    }

    private String priorityFor(String severity) {
        return switch (severity) {
            case "CRITICAL" -> "P1";
            case "HIGH" -> "P2";
            case "MEDIUM" -> "P3";
            default -> "P4";
        };
    }

    private boolean isValidTransition(String oldStatus, String newStatus) {
        return switch (oldStatus) {
            case "SUBMITTED" ->
                Set.of("UNDER_REVIEW", "REJECTED").contains(newStatus);
            case "UNDER_REVIEW" ->
                Set.of("ASSIGNED", "REJECTED").contains(newStatus);
            case "ASSIGNED" ->
                "IN_PROGRESS".equals(newStatus);
            case "IN_PROGRESS" ->
                "RESOLVED".equals(newStatus);
            case "RESOLVED" ->
                "REOPENED".equals(newStatus);
            case "REOPENED" ->
                Set.of("UNDER_REVIEW", "ASSIGNED", "REJECTED")
                    .contains(newStatus);
            default -> false;
        };
    }

    private ComplaintResponse toResponse(Complaint complaint) {
        return new ComplaintResponse(
            complaint.getId(),
            complaint.getTitle(),
            complaint.getDescription(),
            complaint.getCategory().getId(),
            complaint.getCategory().getName(),
            complaint.getSubmittedBy().getId(),
            complaint.getWard() == null ? null : complaint.getWard().getId(),
            complaint.getAddress(),
            complaint.getStatus(),
            complaint.getSeverity(),
            complaint.getPriority(),
            complaint.getSlaDueAt(),
            complaint.getCreatedAt(),
            complaint.getLocation() == null
                ? null : complaint.getLocation().getY(),
            complaint.getLocation() == null
                ? null : complaint.getLocation().getX(),
            complaint.getPhotoPath() == null
                ? null
                : "/api/v1/complaints/" + complaint.getId() + "/photo"
        );
    }
}
