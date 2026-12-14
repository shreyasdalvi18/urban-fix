
package com.urbanfix.api.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public record ComplaintResponse(
    UUID id,
    String title,
    String description,
    Short categoryId,
    String categoryName,
    UUID submittedBy,
    Short wardId,
    String address,
    String status,
    String severity,
    String priority,
    OffsetDateTime slaDueAt,
    OffsetDateTime createdAt,
    Double latitude,
    Double longitude,
    String photoUrl
) {}
