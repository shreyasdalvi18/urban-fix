package com.urbanfix.api.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import com.urbanfix.api.dto.AiPredictionRequest;
import com.urbanfix.api.dto.AiPredictionResponse;

@Service
public class AiClassificationService {

    private final RestClient restClient;

    public AiClassificationService(
        RestClient.Builder builder,
        @Value("${app.ai-service.url:http://127.0.0.1:8000}") String aiServiceUrl
    ) {
        this.restClient = builder
            .baseUrl(aiServiceUrl)
            .build();
    }

    public AiPredictionResponse predict(String text) {
        return restClient.post()
            .uri("/predict")
            .body(new AiPredictionRequest(text))
            .retrieve()
            .body(AiPredictionResponse.class);
    }
}
