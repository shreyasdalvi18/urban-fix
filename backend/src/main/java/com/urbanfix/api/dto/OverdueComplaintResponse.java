package com.urbanfix.api.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public record OverdueComplaintResponse(
    UUID id,
    String title,
    String status,
    String priority,
    String address,
    OffsetDateTime slaDueAt
) {}
