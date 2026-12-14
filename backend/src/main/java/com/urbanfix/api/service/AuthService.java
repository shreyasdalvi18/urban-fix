package com.urbanfix.api.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.urbanfix.api.dto.auth.AdminSetupRequest;
import com.urbanfix.api.dto.auth.AdminRecoveryRequest;
import com.urbanfix.api.dto.auth.CitizenSetupRequest;
import com.urbanfix.api.dto.auth.SignupRequest;
import com.urbanfix.api.entity.User;
import com.urbanfix.api.repository.UserRepository;

@Service
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final String adminSetupKey;

    public AuthService(
        UserRepository users,
        PasswordEncoder encoder,
        @Value("${URBANFIX_ADMIN_SETUP_KEY:}") String adminSetupKey
    ) {
        this.users = users;
        this.encoder = encoder;
        this.adminSetupKey = adminSetupKey;
    }

    @Transactional
    public User signup(SignupRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);

        if (users.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPasswordHash(encoder.encode(request.password()));
        return users.save(user);
    }

    @Transactional(readOnly = true)
    public User citizenLogin(String email, String password) {
        User user = users.findByEmailIgnoreCase(email.trim())
            .orElseThrow(this::invalidCredentials);

        if (!"CITIZEN".equals(user.getRole())
            || user.getPasswordHash() == null
            || !encoder.matches(password, user.getPasswordHash())) {
            throw invalidCredentials();
        }
        return user;
    }

    @Transactional(readOnly = true)
    public User adminLogin(String employeeId, String password) {
        User user = users.findByEmployeeIdIgnoreCase(employeeId.trim())
            .orElseThrow(this::invalidCredentials);

        if (!("ADMIN".equals(user.getRole()) || "WARD_OFFICER".equals(user.getRole()))
            || user.getPasswordHash() == null
            || !encoder.matches(password, user.getPasswordHash())) {
            throw invalidCredentials();
        }
        return user;
    }

    @Transactional
    public User setupAdmin(AdminSetupRequest request) {
        if (adminSetupKey.isBlank() || !MessageDigest.isEqual(
            adminSetupKey.getBytes(StandardCharsets.UTF_8),
            request.setupKey().getBytes(StandardCharsets.UTF_8)
        )) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid setup key");
        }

        User user = users.findByEmployeeIdIgnoreCase(request.employeeId().trim())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Admin account not found"
            ));

        if (!"ADMIN".equals(user.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is not an admin");
        }

        if (user.getPasswordHash() != null) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Admin password has already been initialized"
            );
        }

        user.setPasswordHash(encoder.encode(request.password()));
        return users.save(user);
    }


    @Transactional
    public User recoverAdminPassword(AdminRecoveryRequest request) {
        if (adminSetupKey.isBlank() || !MessageDigest.isEqual(
            adminSetupKey.getBytes(StandardCharsets.UTF_8),
            request.setupKey().getBytes(StandardCharsets.UTF_8)
        )) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid recovery key");
        }

        User user = users.findByEmployeeIdIgnoreCase(request.employeeId().trim())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Admin account not found"
            ));

        if (!"ADMIN".equals(user.getRole())) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Account is not an admin"
            );
        }

        user.setPasswordHash(encoder.encode(request.newPassword()));
        return users.save(user);
    }

    @Transactional
    public User setupCitizen(CitizenSetupRequest request) {
        if (adminSetupKey.isBlank() || !MessageDigest.isEqual(
            adminSetupKey.getBytes(StandardCharsets.UTF_8),
            request.setupKey().getBytes(StandardCharsets.UTF_8)
        )) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid setup key");
        }

        User user = users.findByEmailIgnoreCase(request.email().trim())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Citizen account not found"
            ));

        if (!"CITIZEN".equals(user.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is not a citizen");
        }

        if (user.getPasswordHash() != null) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Citizen password has already been initialized"
            );
        }

        user.setPasswordHash(encoder.encode(request.password()));
        return users.save(user);
    }

    @Transactional(readOnly = true)
    public User findSessionUser(String id) {
        try {
            return users.findById(java.util.UUID.fromString(id))
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Session user not found"
                ));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Invalid session"
            );
        }
    }

    private ResponseStatusException invalidCredentials() {
        return new ResponseStatusException(
            HttpStatus.UNAUTHORIZED, "Invalid credentials"
        );
    }
}
