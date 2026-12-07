package com.urbanfix.api.dto;

import java.time.OffsetDateTime;

public record ComplaintHistoryResponse(
    Long id,
    String oldStatus,
    String newStatus,
    String note,
    OffsetDateTime changedAt
) {}
