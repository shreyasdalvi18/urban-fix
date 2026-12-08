package com.urbanfix.api.service;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.urbanfix.api.dto.DashboardAnalyticsResponse;
import com.urbanfix.api.repository.ComplaintRepository;

@Service
public class AnalyticsService {

    private final ComplaintRepository complaintRepository;

    public AnalyticsService(ComplaintRepository complaintRepository) {
        this.complaintRepository = complaintRepository;
    }

    @Transactional(readOnly = true)
    public DashboardAnalyticsResponse getDashboardAnalytics() {

        long total = complaintRepository.count();
        long resolved = complaintRepository.countByStatus("RESOLVED");
        long rejected = complaintRepository.countByStatus("REJECTED");

        Map<String, Long> byStatus = new LinkedHashMap<>();
        complaintRepository.countComplaintsByStatus().forEach(row ->
            byStatus.put((String) row[0], (Long) row[1])
        );

        Map<String, Long> byCategory = new LinkedHashMap<>();
        complaintRepository.countComplaintsByCategory().forEach(row ->
            byCategory.put((String) row[0], (Long) row[1])
        );

        Map<String, Long> byWard = new LinkedHashMap<>();
        complaintRepository.countComplaintsByWard().forEach(row ->
            byWard.put((String) row[0], (Long) row[1])
        );

        return new DashboardAnalyticsResponse(
            total,
            total - resolved - rejected,
            resolved,
            byStatus,
            byCategory,
            byWard
        );
    }
}
