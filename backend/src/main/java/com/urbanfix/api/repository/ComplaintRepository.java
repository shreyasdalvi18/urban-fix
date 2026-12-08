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

    List<Complaint> findBySlaDueAtBeforeAndStatusNotIn(
        java.time.OffsetDateTime deadline,
        List<String> excludedStatuses
    );


    long countByStatus(String status);

    long countByWardId(Short wardId);

    long countByCategoryId(Short categoryId);

    @org.springframework.data.jpa.repository.Query(
        "SELECT c.status, COUNT(c) FROM Complaint c GROUP BY c.status"
    )
    List<Object[]> countComplaintsByStatus();

    @org.springframework.data.jpa.repository.Query(
        "SELECT c.category.name, COUNT(c) FROM Complaint c GROUP BY c.category.name ORDER BY c.category.name"
    )
    List<Object[]> countComplaintsByCategory();

    @org.springframework.data.jpa.repository.Query(
        "SELECT c.ward.name, COUNT(c) FROM Complaint c WHERE c.ward IS NOT NULL GROUP BY c.ward.name ORDER BY c.ward.name"
    )
    List<Object[]> countComplaintsByWard();

}
