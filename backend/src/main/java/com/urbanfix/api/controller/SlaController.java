package com.urbanfix.api.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.urbanfix.api.dto.OverdueComplaintResponse;
import com.urbanfix.api.service.SlaMonitoringService;

@RestController
@RequestMapping("/api/v1/sla")
public class SlaController {

    private final SlaMonitoringService slaMonitoringService;

    public SlaController(SlaMonitoringService slaMonitoringService) {
        this.slaMonitoringService = slaMonitoringService;
    }

    @GetMapping("/overdue")
    public List<OverdueComplaintResponse> getOverdueComplaints() {
        return slaMonitoringService.getOverdueComplaints();
    }
}
