package com.urbanfix.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateComplaintStatusRequest(
    @NotBlank String status,
    @Size(max = 2000) String note
) {}
