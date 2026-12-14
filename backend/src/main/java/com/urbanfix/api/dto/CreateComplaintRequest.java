package com.urbanfix.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateComplaintRequest(
    @NotBlank @Size(max = 200) String title,
    @NotBlank String description,
    @NotNull Short categoryId,
    Short wardId,
    String address,
    Double latitude,
    Double longitude,
    String severity
) {}
