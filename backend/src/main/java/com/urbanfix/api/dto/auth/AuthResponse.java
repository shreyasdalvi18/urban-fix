package com.urbanfix.api.dto.auth;

import java.util.UUID;

public record AuthResponse(
    UUID id,
    String fullName,
    String email,
    String role,
    String employeeId
) {}
