
from typing import Any

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from backend.model_service import model_service


class PredictionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    features: dict[str, Any]


class ExplanationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    features: dict[str, Any]
    top_n: int = Field(default=10, ge=1, le=48)


app = FastAPI(
    title="Healthcare Fraud Detection API",
    description="Provider-level fraud detection and risk assessment",
    version="1.0.0"
)


@app.get("/")
def root():
    return {
        "application": "Healthcare Fraud Detection and Risk Assessment",
        "status": "running"
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "model_loaded": True,
        "model_type": type(model_service.model).__name__,
        "feature_count": len(model_service.feature_columns),
        "classification_threshold": model_service.threshold
    }


@app.get("/api/model-info")
def model_info():
    return {
        "model_name": model_service.model_config["model"],
        "input_level": "provider",
        "feature_count": len(model_service.feature_columns),
        "feature_columns": model_service.feature_columns,
        "classification_threshold": model_service.threshold,
        "risk_categories": ["Low", "Medium", "High"],
        "requires_preprocessed_features": True
    }


@app.post("/api/predict")
def predict(request: PredictionRequest):
    try:
        return model_service.predict(request.features)
    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=error.args[0] if error.args else str(error)
        ) from error


@app.post("/api/explain")
def explain(request: ExplanationRequest):
    try:
        return model_service.explain(
            request.features,
            request.top_n
        )
    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=error.args[0] if error.args else str(error)
        ) from error
