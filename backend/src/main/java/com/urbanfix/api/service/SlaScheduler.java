package com.urbanfix.api.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class SlaScheduler {

    private static final Logger log =
        LoggerFactory.getLogger(SlaScheduler.class);

    private final SlaMonitoringService slaMonitoringService;

    public SlaScheduler(SlaMonitoringService slaMonitoringService) {
        this.slaMonitoringService = slaMonitoringService;
    }

    @Scheduled(fixedRate = 300000)
    public void checkOverdueComplaints() {
        var overdue = slaMonitoringService.getOverdueComplaints();

        if (!overdue.isEmpty()) {
            log.warn("SLA ALERT: {} overdue complaints detected.", overdue.size());

            overdue.forEach(complaint ->
                log.warn(
                    "Overdue complaint: id={}, title={}, priority={}, due={}",
                    complaint.id(),
                    complaint.title(),
                    complaint.priority(),
                    complaint.slaDueAt()
                )
            );
        } else {
            log.info("SLA check completed. No overdue complaints.");
        }
    }
}
