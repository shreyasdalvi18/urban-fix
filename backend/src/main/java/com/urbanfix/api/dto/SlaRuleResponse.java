package com.urbanfix.api.dto;

import java.time.OffsetDateTime;

public record SlaRuleResponse(
        Long id,
        Short categoryId,
        String categoryCode,
        String categoryName,
        String severity,
        Integer responseTimeMinutes,
        Integer resolutionTimeMinutes,
        OffsetDateTime createdAt
) {
}
