package com.urbanfix.api.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.urbanfix.api.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, Short> {

    Optional<Category> findByCode(String code);

    List<Category> findByIsActiveTrueOrderByNameAsc();
}
