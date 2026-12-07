package com.urbanfix.api.dto;

import java.util.UUID;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateComplaintRequest(
    @NotBlank @Size(max = 200) String title,
    @NotBlank String description,
    @NotNull Short categoryId,
    @NotNull UUID submittedBy,
    Short wardId,
    String address,
    Double latitude,
    Double longitude,
    String severity
) {}
