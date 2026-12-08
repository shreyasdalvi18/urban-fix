import csv
import json
import math
import re
from collections import Counter, defaultdict

def extract_features(text):
    text = re.sub(r"\s+", " ", text.lower().strip())
    features = Counter()

    for n in range(2, 6):
        for i in range(len(text) - n + 1):
            features[text[i:i+n]] += 1

    return features

class_counts = Counter()
feature_counts = defaultdict(Counter)
total_features = Counter()
vocabulary = set()

with open("training_data.csv", "r", encoding="utf-8") as file:
    reader = csv.DictReader(file)

    for row in reader:
        text = row["text"]
        category = row["category"].strip()
        features = extract_features(text)

        class_counts[category] += 1
        feature_counts[category].update(features)
        total_features[category] += sum(features.values())
        vocabulary.update(features.keys())

model = {
    "class_counts": dict(class_counts),
    "feature_counts": {
        category: dict(counts)
        for category, counts in feature_counts.items()
    },
    "total_features": dict(total_features),
    "vocabulary_size": len(vocabulary),
    "categories": sorted(class_counts.keys())
}

with open("complaint_model.json", "w", encoding="utf-8") as file:
    json.dump(model, file, ensure_ascii=False)

print("Training completed successfully!")
print("Total samples:", sum(class_counts.values()))
print("Categories:", sorted(class_counts.keys()))
print("Vocabulary size:", len(vocabulary))
print("Model saved: complaint_model.json")
