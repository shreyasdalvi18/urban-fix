package com.urbanfix.api.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.urbanfix.api.entity.Department;

public interface DepartmentRepository extends JpaRepository<Department, Short> {

    Optional<Department> findByCode(String code);
}
