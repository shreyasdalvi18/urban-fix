package com.urbanfix.api.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.urbanfix.api.dto.AiPredictionRequest;
import com.urbanfix.api.dto.AiPredictionResponse;
import com.urbanfix.api.service.AiClassificationService;

@RestController
@RequestMapping("/api/v1/ai")
public class AiController {

    private final AiClassificationService aiClassificationService;

    public AiController(AiClassificationService aiClassificationService) {
        this.aiClassificationService = aiClassificationService;
    }

    @PostMapping("/predict")
    public AiPredictionResponse predict(@RequestBody AiPredictionRequest request) {
        if (request.text() == null || request.text().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Complaint text cannot be empty"
            );
        }

        try {
            return aiClassificationService.predict(request.text());
        } catch (Exception exception) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "AI classification service is unavailable"
            );
        }
    }
}
