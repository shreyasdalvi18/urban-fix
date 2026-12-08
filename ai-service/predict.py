import json
import math
import re
from collections import Counter

with open("complaint_model.json", "r", encoding="utf-8") as file:
    model = json.load(file)

def extract_features(text):
    text = re.sub(r"\s+", " ", text.lower().strip())
    features = Counter()

    for n in range(2, 6):
        for i in range(len(text) - n + 1):
            features[text[i:i+n]] += 1

    return features

def predict(text):
    if not text or not text.strip():
        raise ValueError("Complaint text cannot be empty.")

    features = extract_features(text)
    categories = model["categories"]
    vocabulary_size = model["vocabulary_size"]

    scores = {}

    for category in categories:
        class_count = model["class_counts"][category]
        total_samples = sum(model["class_counts"].values())

        score = math.log(class_count / total_samples)

        denominator = (
            model["total_features"][category] + vocabulary_size
        )

        category_features = model["feature_counts"][category]

        for feature, count in features.items():
            probability = (
                category_features.get(feature, 0) + 1
            ) / denominator

            score += count * math.log(probability)

        scores[category] = score

    max_score = max(scores.values())
    probabilities = {
        category: math.exp(score - max_score)
        for category, score in scores.items()
    }

    total = sum(probabilities.values())

    probabilities = {
        category: round(value / total * 100, 2)
        for category, value in probabilities.items()
    }

    predicted_category = max(scores, key=scores.get)

    return {
        "predicted_category": predicted_category,
        "confidence": probabilities[predicted_category],
        "all_predictions": dict(
            sorted(
                probabilities.items(),
                key=lambda item: item[1],
                reverse=True
            )
        )
    }

if __name__ == "__main__":
    tests = [
        "There is a large pothole on the road",
        "हमारे इलाके में पानी नहीं आ रहा है",
        "रस्त्यावर कचरा पडला आहे",
        "The drainage is blocked",
        "Street light is not working"
    ]

    for complaint in tests:
        result = predict(complaint)
        print("\nComplaint:", complaint)
        print("Prediction:", result["predicted_category"])
        print("Confidence:", str(result["confidence"]) + "%")
