package com.urbanfix.api.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.urbanfix.api.dto.SlaRuleResponse;
import com.urbanfix.api.entity.SlaRule;

public interface SlaRuleRepository extends JpaRepository<SlaRule, Long> {

    Optional<SlaRule> findByCategoryIdAndSeverity(
        Short categoryId, String severity
    );

    @Query("""
        SELECT new com.urbanfix.api.dto.SlaRuleResponse(
            s.id, c.id, c.code, c.name, s.severity,
            s.responseTimeMinutes, s.resolutionTimeMinutes, s.createdAt
        )
        FROM SlaRule s
        JOIN s.category c
        ORDER BY c.name ASC, s.severity ASC
        """)
    List<SlaRuleResponse> findAllSlaRuleResponses();
}
