
import math
from pathlib import Path

import pandas as pd
import pytest
from fastapi.testclient import TestClient

from backend.main import app
from backend.model_service import model_service


PROJECT_ROOT = Path(__file__).resolve().parents[2]
VALIDATION_PATH = (
    PROJECT_ROOT / "data" / "processed" / "splits" / "X_val.csv"
)

client = TestClient(app)


@pytest.fixture(scope="module")
def sample_features():
    data = pd.read_csv(VALIDATION_PATH)
    return data.iloc[0].to_dict()


def test_root():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["status"] == "running"


def test_health():
    response = client.get("/api/health")

    assert response.status_code == 200

    result = response.json()

    assert result["status"] == "healthy"
    assert result["model_loaded"] is True
    assert result["model_type"] == "CatBoostClassifier"
    assert result["feature_count"] == 48
    assert result["classification_threshold"] == 0.22


def test_model_info():
    response = client.get("/api/model-info")

    assert response.status_code == 200

    result = response.json()

    assert result["feature_count"] == 48
    assert len(result["feature_columns"]) == 48
    assert result["feature_columns"] == model_service.feature_columns
    assert result["requires_preprocessed_features"] is True


def test_prediction(sample_features):
    response = client.post(
        "/api/predict",
        json={"features": sample_features}
    )

    assert response.status_code == 200

    result = response.json()

    assert math.isclose(
        result["model_score"],
        0.002952,
        abs_tol=0.00001
    )

    assert result["risk_score"] == 0.3
    assert result["risk_category"] == "Low"
    assert result["predicted_label"] == 0
    assert result["requires_investigation"] is False


def test_prediction_matches_model(sample_features):
    response = client.post(
        "/api/predict",
        json={"features": sample_features}
    )

    assert response.status_code == 200

    input_data = model_service.validate_features(
        sample_features
    )

    expected_score = float(
        model_service.model.predict_proba(input_data)[0, 1]
    )

    assert math.isclose(
        response.json()["model_score"],
        expected_score,
        abs_tol=0.000001
    )


def test_missing_feature(sample_features):
    invalid_features = sample_features.copy()
    invalid_features.pop("TotalReimbursed")

    response = client.post(
        "/api/predict",
        json={"features": invalid_features}
    )

    assert response.status_code == 422


def test_extra_feature(sample_features):
    invalid_features = sample_features.copy()
    invalid_features["UnknownFeature"] = 100

    response = client.post(
        "/api/predict",
        json={"features": invalid_features}
    )

    assert response.status_code == 422


def test_invalid_feature_type(sample_features):
    invalid_features = sample_features.copy()
    invalid_features["TotalReimbursed"] = "invalid"

    response = client.post(
        "/api/predict",
        json={"features": invalid_features}
    )

    assert response.status_code == 422


def test_boolean_feature_rejected(sample_features):
    invalid_features = sample_features.copy()
    invalid_features["TotalReimbursed"] = True

    response = client.post(
        "/api/predict",
        json={"features": invalid_features}
    )

    assert response.status_code == 422


def test_explanation(sample_features):
    response = client.post(
        "/api/explain",
        json={
            "features": sample_features,
            "top_n": 10
        }
    )

    assert response.status_code == 200

    result = response.json()
    explanation = result["explanation"]

    assert explanation["method"] == "SHAP TreeExplainer"
    assert explanation["total_features"] == 48
    assert len(explanation["top_features"]) == 10

    assert result["predicted_label"] == 0

    assert (
        explanation["top_features"][0]["feature"]
        == "ClaimsPerBeneficiary"
    )

    assert math.isclose(
        explanation["top_features"][0]["shap_value"],
        -0.250615,
        abs_tol=0.00001
    )


def test_explanation_limit(sample_features):
    response = client.post(
        "/api/explain",
        json={
            "features": sample_features,
            "top_n": 5
        }
    )

    assert response.status_code == 200
    assert len(response.json()["explanation"]["top_features"]) == 5


def test_invalid_explanation_limit(sample_features):
    response = client.post(
        "/api/explain",
        json={
            "features": sample_features,
            "top_n": 50
        }
    )

    assert response.status_code == 422


def test_missing_request_body():
    response = client.post(
        "/api/predict",
        json={}
    )

    assert response.status_code == 422
