package com.urbanfix.api.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.urbanfix.api.dto.auth.*;
import com.urbanfix.api.entity.User;
import com.urbanfix.api.service.AuthService;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private static final String SESSION_USER_ID = "URBANFIX_USER_ID";
    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse signup(
        @Valid @RequestBody SignupRequest request,
        HttpServletRequest servletRequest
    ) {
        return startSession(auth.signup(request), servletRequest);
    }

    @PostMapping("/login")
    public AuthResponse citizenLogin(
        @Valid @RequestBody LoginRequest request,
        HttpServletRequest servletRequest
    ) {
        return startSession(
            auth.citizenLogin(request.identifier(), request.password()),
            servletRequest
        );
    }

    @PostMapping("/admin/login")
    public AuthResponse adminLogin(
        @Valid @RequestBody LoginRequest request,
        HttpServletRequest servletRequest
    ) {
        return startSession(
            auth.adminLogin(request.identifier(), request.password()),
            servletRequest
        );
    }

    @PostMapping("/admin/setup")
    public AuthResponse setupAdmin(
        @Valid @RequestBody AdminSetupRequest request,
        HttpServletRequest servletRequest
    ) {
        return startSession(auth.setupAdmin(request), servletRequest);
    }


    @PostMapping("/admin/recover")
    public AuthResponse recoverAdminPassword(
        @Valid @RequestBody AdminRecoveryRequest request,
        HttpServletRequest servletRequest
    ) {
        String remote = servletRequest.getRemoteAddr();
        boolean loopback = "127.0.0.1".equals(remote)
            || "::1".equals(remote)
            || "0:0:0:0:0:0:0:1".equalsIgnoreCase(remote)
            || "::ffff:127.0.0.1".equalsIgnoreCase(remote);

        if (!loopback) {
            throw new org.springframework.web.server.ResponseStatusException(
                HttpStatus.FORBIDDEN, "Recovery is only available locally"
            );
        }

        return startSession(auth.recoverAdminPassword(request), servletRequest);
    }

    @PostMapping("/citizen/setup")
    public AuthResponse setupCitizen(
        @Valid @RequestBody CitizenSetupRequest request,
        HttpServletRequest servletRequest
    ) {
        return startSession(auth.setupCitizen(request), servletRequest);
    }

    @GetMapping("/me")
    public AuthResponse me(HttpServletRequest request) {
        Object id = request.getSession(false) == null ? null
            : request.getSession(false).getAttribute(SESSION_USER_ID);

        if (id == null) {
            throw new org.springframework.web.server.ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Not logged in"
            );
        }

        User user = authUserFromSession(request);
        return response(user);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) session.invalidate();
    }

    private AuthResponse startSession(User user, HttpServletRequest request) {
        HttpSession old = request.getSession(false);
        if (old != null) old.invalidate();

        request.getSession(true).setAttribute(SESSION_USER_ID, user.getId().toString());
        request.getSession(true).setAttribute("URBANFIX_USER_ROLE", user.getRole());
        return response(user);
    }

    private User authUserFromSession(HttpServletRequest request) {
        String id = (String) request.getSession(false).getAttribute(SESSION_USER_ID);
        return auth.findSessionUser(id);
    }

    private AuthResponse response(User user) {
        return new AuthResponse(
            user.getId(), user.getFullName(), user.getEmail(),
            user.getRole(), user.getEmployeeId()
        );
    }
}
