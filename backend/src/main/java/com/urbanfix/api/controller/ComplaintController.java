package com.urbanfix.api.controller;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.urbanfix.api.dto.*;
import com.urbanfix.api.service.ComplaintService;

@RestController
@RequestMapping("/api/v1/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ComplaintResponse createComplaint(
        @Valid @RequestBody CreateComplaintRequest request
    ) {
        return complaintService.createComplaint(request);
    }

    @GetMapping("/queue")
    public org.springframework.data.domain.Page<ComplaintResponse> getComplaintQueue(
        @RequestParam String status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return complaintService.getComplaintQueue(status, page, size);
    }

    @GetMapping("/{id}")
    public ComplaintResponse getComplaint(@PathVariable UUID id) {
        return complaintService.getComplaint(id);
    }

    @GetMapping
    public List<ComplaintResponse> getComplaints(
        @RequestParam UUID submittedBy
    ) {
        return complaintService.getComplaintsByCitizen(submittedBy);
    }

    @PatchMapping("/{id}/status")
    public ComplaintResponse updateStatus(
        @PathVariable UUID id,
        @Valid @RequestBody UpdateComplaintStatusRequest request
    ) {
        return complaintService.updateStatus(id, request);
    }

    @GetMapping("/{id}/history")
    public List<ComplaintHistoryResponse> getHistory(@PathVariable UUID id) {
        return complaintService.getHistory(id);
    }

    @GetMapping("/ward-queue")
    public org.springframework.data.domain.Page<ComplaintResponse> getWardComplaintQueue(
        @RequestParam Short wardId,
        @RequestParam String status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return complaintService.getWardComplaintQueue(wardId, status, page, size);
    }
}
