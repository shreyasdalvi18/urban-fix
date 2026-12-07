package com.urbanfix.api.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.urbanfix.api.entity.Ward;

public interface WardRepository extends JpaRepository<Ward, Short> {

    Optional<Ward> findByName(String name);
}
