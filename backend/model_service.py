
from pathlib import Path
import json
import joblib
import numpy as np
import pandas as pd
import shap


PROJECT_ROOT = Path(__file__).resolve().parents[1]
MODEL_DIR = PROJECT_ROOT / "models"


class ModelService:
    def __init__(self):
        self.model = joblib.load(
            MODEL_DIR / "final_fraud_detection_model.pkl"
        )

        self.model_config = self.load_json(
            "final_model_config.json"
        )

        self.feature_schema = self.load_json(
            "feature_schema.json"
        )

        self.risk_config = self.load_json(
            "risk_scoring_config.json"
        )

        self.feature_columns = self.feature_schema["feature_columns"]
        self.threshold = float(self.model_config["threshold"])
        self.low_threshold = float(
            self.risk_config["low_risk_threshold"]
        )
        self.high_threshold = float(
            self.risk_config["high_risk_threshold"]
        )

        if len(self.feature_columns) != 48:
            raise ValueError("Expected exactly 48 model features.")

        if len(set(self.feature_columns)) != 48:
            raise ValueError("Duplicate feature names found.")

        model_features = list(
            getattr(self.model, "feature_names_", [])
        )

        if model_features and model_features != self.feature_columns:
            raise ValueError("Model feature order does not match.")

        if not 0 < self.low_threshold < self.high_threshold < 1:
            raise ValueError("Invalid risk thresholds.")

        if not np.isclose(self.high_threshold, self.threshold):
            raise ValueError("Risk and classification thresholds differ.")

        self.explainer = shap.TreeExplainer(self.model)

    def load_json(self, filename):
        with open(
            MODEL_DIR / filename,
            "r",
            encoding="utf-8"
        ) as file:
            return json.load(file)

    def validate_features(self, features):
        expected = set(self.feature_columns)
        received = set(features)

        missing = sorted(expected - received)
        extra = sorted(received - expected)

        if missing or extra:
            raise ValueError({
                "missing_features": missing,
                "unexpected_features": extra
            })

        values = []

        for name in self.feature_columns:
            value = features[name]

            if isinstance(value, bool):
                raise ValueError(f"Invalid value for {name}")

            if not isinstance(value, (int, float)):
                raise ValueError(f"Non-numeric value for {name}")

            if not np.isfinite(value):
                raise ValueError(f"Non-finite value for {name}")

            values.append(float(value))

        return pd.DataFrame(
            [values],
            columns=self.feature_columns
        )

    def classify_risk(self, score):
        if score < self.low_threshold:
            return "Low"

        if score < self.high_threshold:
            return "Medium"

        return "High"

    def predict_from_data(self, input_data):
        model_score = float(
            self.model.predict_proba(input_data)[0, 1]
        )

        predicted_label = int(model_score >= self.threshold)

        return {
            "model_score": round(model_score, 6),
            "risk_score": round(model_score * 100, 2),
            "risk_category": self.classify_risk(model_score),
            "predicted_label": predicted_label,
            "prediction": (
                "Potential Fraud"
                if predicted_label == 1
                else "Non-Fraud"
            ),
            "classification_threshold": self.threshold,
            "requires_investigation": bool(predicted_label)
        }

    def predict(self, features):
        input_data = self.validate_features(features)
        return self.predict_from_data(input_data)

    def explain(self, features, top_n=10):
        if not 1 <= top_n <= len(self.feature_columns):
            raise ValueError("Invalid number of explanation features.")

        input_data = self.validate_features(features)
        prediction = self.predict_from_data(input_data)

        explanation = self.explainer(input_data)

        shap_values = np.asarray(
            explanation.values[0],
            dtype=float
        )

        base_value = float(
            np.asarray(explanation.base_values).reshape(-1)[0]
        )

        if shap_values.shape != (len(self.feature_columns),):
            raise ValueError("Unexpected SHAP output shape.")

        if not np.isfinite(shap_values).all():
            raise ValueError("Invalid SHAP values.")

        contributions = []

        for index, feature in enumerate(self.feature_columns):
            shap_value = float(shap_values[index])

            contributions.append({
                "feature": feature,
                "feature_value": float(input_data.iloc[0, index]),
                "shap_value": round(shap_value, 6),
                "absolute_shap": round(abs(shap_value), 6),
                "influence": (
                    "Increases Fraud Score"
                    if shap_value > 0
                    else "Decreases Fraud Score"
                    if shap_value < 0
                    else "No Contribution"
                )
            })

        contributions.sort(
            key=lambda item: abs(item["shap_value"]),
            reverse=True
        )

        return {
            **prediction,
            "explanation": {
                "method": "SHAP TreeExplainer",
                "contribution_scale": "raw model score (log-odds)",
                "base_value": round(base_value, 6),
                "total_features": len(self.feature_columns),
                "top_features": contributions[:top_n]
            }
        }


model_service = ModelService()
