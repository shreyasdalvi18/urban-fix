package com.urbanfix.api.dto;

import java.util.Map;

public record AiPredictionResponse(
    String status,
    String complaint,
    String predicted_category,
    Double confidence,
    Map<String, Double> all_predictions
) {}
