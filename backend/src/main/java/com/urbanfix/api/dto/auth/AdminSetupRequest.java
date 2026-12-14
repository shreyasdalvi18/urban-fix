package com.urbanfix.api.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AdminSetupRequest(
    @NotBlank String employeeId,
    @NotBlank String setupKey,
    @NotBlank @Size(min = 8, max = 72) String password
) {}
