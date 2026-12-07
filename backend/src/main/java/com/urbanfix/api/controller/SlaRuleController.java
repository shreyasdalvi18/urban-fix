package com.urbanfix.api.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.urbanfix.api.dto.SlaRuleResponse;
import com.urbanfix.api.service.SlaRuleService;

@RestController
@RequestMapping("/api/v1/sla-rules")
public class SlaRuleController {

    private final SlaRuleService slaRuleService;

    public SlaRuleController(SlaRuleService slaRuleService) {
        this.slaRuleService = slaRuleService;
    }

    @GetMapping
    public List<SlaRuleResponse> getSlaRules() {
        return slaRuleService.getAllSlaRules();
    }
}
