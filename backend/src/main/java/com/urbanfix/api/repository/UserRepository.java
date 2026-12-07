package com.urbanfix.api.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.urbanfix.api.entity.User;

public interface UserRepository extends JpaRepository<User, UUID> {
}
