package com.urbanfix.api.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.urbanfix.api.entity.Complaint;

public interface ComplaintRepository extends JpaRepository<Complaint, UUID> {

    List<Complaint> findBySubmittedByIdOrderByCreatedAtDesc(UUID userId);

    List<Complaint> findByStatusOrderByCreatedAtDesc(String status);

    List<Complaint> findByWardIdOrderByCreatedAtDesc(Short wardId);

    Page<Complaint> findByStatus(String status, Pageable pageable);

    Page<Complaint> findByWardId(Short wardId, Pageable pageable);

    Page<Complaint> findByWardIdAndStatus(Short wardId, String status, Pageable pageable);
}
