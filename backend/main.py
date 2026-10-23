
from typing import Any

from fastapi import Depends, FastAPI, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.db_models import Assessment
from backend.model_service import model_service


class PredictionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    features: dict[str, Any]


class ExplanationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    features: dict[str, Any]
    top_n: int = Field(default=10, ge=1, le=48)


class AssessmentRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    provider_id: str = Field(min_length=1, max_length=100)
    features: dict[str, Any]
    top_n: int = Field(default=10, ge=1, le=48)


app = FastAPI(
    title="Healthcare Fraud Detection API",
    description="Provider-level fraud detection and risk assessment",
    version="1.0.0"
)


def assessment_to_dict(assessment):
    return {
        "id": assessment.id,
        "provider_id": assessment.provider_id,
        "model_name": assessment.model_name,
        "model_score": assessment.model_score,
        "risk_score": assessment.risk_score,
        "risk_category": assessment.risk_category,
        "predicted_label": assessment.predicted_label,
        "classification_threshold": assessment.classification_threshold,
        "features": assessment.features,
        "explanation": assessment.explanation,
        "created_at": assessment.created_at.isoformat()
    }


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


@app.post("/api/assessments", status_code=201)
def create_assessment(
    request: AssessmentRequest,
    db: Session = Depends(get_db)
):
    try:
        result = model_service.explain(
            request.features,
            request.top_n
        )
    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=error.args[0] if error.args else str(error)
        ) from error

    provider_id = request.provider_id.strip()

    if not provider_id:
        raise HTTPException(
            status_code=422,
            detail="Provider ID cannot be blank."
        )

    assessment = Assessment(
        provider_id=provider_id,
        model_name=model_service.model_config["model"],
        model_score=result["model_score"],
        risk_score=result["risk_score"],
        risk_category=result["risk_category"],
        predicted_label=result["predicted_label"],
        classification_threshold=result["classification_threshold"],
        features=request.features,
        explanation=result["explanation"]
    )

    try:
        db.add(assessment)
        db.commit()
        db.refresh(assessment)
    except Exception:
        db.rollback()
        raise

    return assessment_to_dict(assessment)


@app.get("/api/assessments")
def list_assessments(
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    statement = (
        select(Assessment)
        .order_by(
            Assessment.created_at.desc(),
            Assessment.id.desc()
        )
        .limit(limit)
    )

    assessments = db.scalars(statement).all()

    return {
        "count": len(assessments),
        "assessments": [
            assessment_to_dict(item)
            for item in assessments
        ]
    }


@app.get("/api/assessments/{assessment_id}")
def get_assessment(
    assessment_id: str,
    db: Session = Depends(get_db)
):
    assessment = db.get(Assessment, assessment_id)

    if assessment is None:
        raise HTTPException(
            status_code=404,
            detail="Assessment not found."
        )

    return assessment_to_dict(assessment)
