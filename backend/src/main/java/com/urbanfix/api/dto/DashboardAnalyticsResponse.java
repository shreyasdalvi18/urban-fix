package com.urbanfix.api.dto;

import java.util.Map;

public record DashboardAnalyticsResponse(
    long totalComplaints,
    long pendingComplaints,
    long resolvedComplaints,
    Map<String, Long> complaintsByStatus,
    Map<String, Long> complaintsByCategory,
    Map<String, Long> complaintsByWard
) {}
