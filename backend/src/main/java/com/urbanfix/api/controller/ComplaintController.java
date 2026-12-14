
package com.urbanfix.api.controller;

import java.nio.file.Path;
import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.urbanfix.api.dto.*;
import com.urbanfix.api.service.ComplaintService;
import com.urbanfix.api.service.ComplaintPhotoStorageService;

@RestController
@RequestMapping("/api/v1/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;
    private final ComplaintPhotoStorageService photoStorageService;

    public ComplaintController(
        ComplaintService complaintService,
        ComplaintPhotoStorageService photoStorageService
    ) {
        this.complaintService = complaintService;
        this.photoStorageService = photoStorageService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ComplaintResponse createComplaint(
        @Valid @RequestBody CreateComplaintRequest request,
        Authentication authentication
    ) {
        requireCitizen(authentication);
        return complaintService.createComplaint(request, userId(authentication));
    }

    @GetMapping("/queue")
    public Page<ComplaintResponse> getComplaintQueue(
        @RequestParam String status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return complaintService.getComplaintQueue(status, page, size);
    }

    @GetMapping("/ward-queue")
    public Page<ComplaintResponse> getWardComplaintQueue(
        @RequestParam Short wardId,
        @RequestParam String status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return complaintService.getWardComplaintQueue(wardId, status, page, size);
    }

    @GetMapping("/{id}")
    public ComplaintResponse getComplaint(
        @PathVariable UUID id,
        Authentication authentication
    ) {
        ComplaintResponse complaint = complaintService.getComplaint(id);
        requireOwnerOrStaff(complaint, authentication);
        return complaint;
    }

    @GetMapping
    public List<ComplaintResponse> getComplaints(
        Authentication authentication
    ) {
        requireCitizen(authentication);
        return complaintService.getComplaintsByCitizen(userId(authentication));
    }

    @PatchMapping("/{id}/status")
    public ComplaintResponse updateStatus(
        @PathVariable UUID id,
        @Valid @RequestBody UpdateComplaintStatusRequest request,
        Authentication authentication
    ) {
        requireStaff(authentication);
        return complaintService.updateStatus(id, request, userId(authentication));
    }

    @GetMapping("/{id}/history")
    public List<ComplaintHistoryResponse> getHistory(
        @PathVariable UUID id,
        Authentication authentication
    ) {
        ComplaintResponse complaint = complaintService.getComplaint(id);
        requireOwnerOrStaff(complaint, authentication);
        return complaintService.getHistory(id);
    }

    @PostMapping(
        value = "/{id}/photo",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Void> uploadPhoto(
        @PathVariable UUID id,
        @RequestParam("file") MultipartFile file,
        Authentication authentication
    ) {
        ComplaintResponse complaint = complaintService.getComplaint(id);
        requireOwnerOrStaff(complaint, authentication);

        String filename = photoStorageService.save(file);

        try {
            complaintService.attachPhoto(id, filename);
        } catch (RuntimeException ex) {
            photoStorageService.delete(filename);
            throw ex;
        }

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/photo")
    public ResponseEntity<Resource> getPhoto(
        @PathVariable UUID id,
        Authentication authentication
    ) {
        ComplaintResponse complaint = complaintService.getComplaint(id);
        requireOwnerOrStaff(complaint, authentication);

        String filename = complaintService.getPhotoPath(id);
        Path photoPath = photoStorageService.load(filename);

        MediaType mediaType = filename.toLowerCase().endsWith(".png")
            ? MediaType.IMAGE_PNG
            : MediaType.IMAGE_JPEG;

        return ResponseEntity.ok()
            .contentType(mediaType)
            .cacheControl(CacheControl.noStore())
            .body(new FileSystemResource(photoPath));
    }

    private UUID userId(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Login required"
            );
        }

        try {
            return UUID.fromString(authentication.getName());
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Invalid session"
            );
        }
    }

    private boolean isStaff(Authentication authentication) {
        return authentication != null
            && authentication.getAuthorities().stream()
                .anyMatch(a ->
                    a.getAuthority().equals("ROLE_ADMIN")
                    || a.getAuthority().equals("ROLE_WARD_OFFICER")
                );
    }

    private void requireCitizen(Authentication authentication) {
        if (authentication == null
            || !authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_CITIZEN"))) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Citizen account required"
            );
        }
    }

    private void requireStaff(Authentication authentication) {
        if (!isStaff(authentication)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Staff account required"
            );
        }
    }

    private void requireOwnerOrStaff(
        ComplaintResponse complaint,
        Authentication authentication
    ) {
        if (authentication == null) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Login required"
            );
        }

        if (!isStaff(authentication)
            && !complaint.submittedBy().equals(userId(authentication))) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Access denied"
            );
        }
    }
}
