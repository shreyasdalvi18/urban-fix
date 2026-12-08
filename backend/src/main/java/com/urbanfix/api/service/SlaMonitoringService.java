package com.urbanfix.api.service;

import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.urbanfix.api.dto.OverdueComplaintResponse;
import com.urbanfix.api.repository.ComplaintRepository;

@Service
public class SlaMonitoringService {

    private final ComplaintRepository complaintRepository;

    public SlaMonitoringService(ComplaintRepository complaintRepository) {
        this.complaintRepository = complaintRepository;
    }

    @Transactional(readOnly = true)
    public List<OverdueComplaintResponse> getOverdueComplaints() {
        return complaintRepository
            .findBySlaDueAtBeforeAndStatusNotIn(
                OffsetDateTime.now(),
                List.of("RESOLVED", "REJECTED")
            )
            .stream()
            .map(c -> new OverdueComplaintResponse(
                c.getId(),
                c.getTitle(),
                c.getStatus(),
                c.getPriority(),
                c.getAddress(),
                c.getSlaDueAt()
            ))
            .toList();
    }
}
