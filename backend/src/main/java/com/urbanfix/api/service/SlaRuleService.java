package com.urbanfix.api.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.urbanfix.api.dto.SlaRuleResponse;
import com.urbanfix.api.repository.SlaRuleRepository;

@Service
@Transactional(readOnly = true)
public class SlaRuleService {

    private final SlaRuleRepository slaRuleRepository;

    public SlaRuleService(SlaRuleRepository slaRuleRepository) {
        this.slaRuleRepository = slaRuleRepository;
    }

    public List<SlaRuleResponse> getAllSlaRules() {
        return slaRuleRepository.findAllSlaRuleResponses();
    }
}
