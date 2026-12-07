package com.urbanfix.api.dto;

import java.util.UUID;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateComplaintStatusRequest(
    @NotBlank String status,
    @NotNull UUID changedBy,
    @Size(max = 2000) String note
) {}
