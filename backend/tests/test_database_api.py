
from pathlib import Path
from uuid import uuid4

import pandas as pd
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from backend.database import Base, engine, get_db
from backend.db_models import Assessment
from backend.main import app


PROJECT_ROOT = Path(__file__).resolve().parents[2]
VALIDATION_PATH = (
    PROJECT_ROOT / "data" / "processed" / "splits" / "X_val.csv"
)

TEST_DATABASE_NAME = "health_fraud_test_db"


@pytest.fixture(scope="module")
def test_engine():
    if engine.url.database != "health_fraud_db":
        raise RuntimeError("Unexpected application database configuration.")

    if engine.url.port != 5433:
        raise RuntimeError("Unexpected PostgreSQL port.")

    test_url = engine.url.set(database=TEST_DATABASE_NAME)

    if test_url.database == engine.url.database:
        raise RuntimeError("Test database cannot be the main database.")

    database_engine = create_engine(
        test_url,
        pool_pre_ping=True
    )

    Base.metadata.create_all(bind=database_engine)

    yield database_engine

    database_engine.dispose()


@pytest.fixture()
def database_client(test_engine):
    connection = test_engine.connect()
    transaction = connection.begin()

    session = Session(
        bind=connection,
        join_transaction_mode="create_savepoint",
        expire_on_commit=False
    )

    def override_get_db():
        yield session

    app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(app) as client:
            yield client, session
    finally:
        app.dependency_overrides.pop(get_db, None)
        session.close()
        transaction.rollback()
        connection.close()


@pytest.fixture()
def sample_features():
    data = pd.read_csv(VALIDATION_PATH)
    return data.iloc[0].to_dict()


def make_assessment_payload(features):
    return {
        "provider_id": f"TEST_{uuid4().hex[:12]}",
        "features": features.copy(),
        "top_n": 5
    }


def test_create_assessment(database_client, sample_features):
    client, session = database_client

    payload = make_assessment_payload(sample_features)

    response = client.post(
        "/api/assessments",
        json=payload
    )

    assert response.status_code == 201, response.text

    result = response.json()

    assert result["provider_id"] == payload["provider_id"]
    assert result["model_name"] == "Tuned CatBoost"
    assert result["risk_score"] == 0.3
    assert result["risk_category"] == "Low"
    assert result["predicted_label"] == 0
    assert result["classification_threshold"] == 0.22
    assert len(result["explanation"]["top_features"]) == 5
    assert result["id"]
    assert result["created_at"]

    saved = session.get(Assessment, result["id"])

    assert saved is not None
    assert saved.provider_id == payload["provider_id"]


def test_get_assessment(database_client, sample_features):
    client, session = database_client

    payload = make_assessment_payload(sample_features)

    create_response = client.post(
        "/api/assessments",
        json=payload
    )

    assert create_response.status_code == 201, create_response.text

    assessment_id = create_response.json()["id"]

    response = client.get(
        f"/api/assessments/{assessment_id}"
    )

    assert response.status_code == 200

    result = response.json()

    assert result["id"] == assessment_id
    assert result["provider_id"] == payload["provider_id"]
    assert result["risk_category"] == "Low"
    assert len(result["features"]) == 48
    assert len(result["explanation"]["top_features"]) == 5


def test_assessment_history(database_client, sample_features):
    client, session = database_client

    payload = make_assessment_payload(sample_features)

    create_response = client.post(
        "/api/assessments",
        json=payload
    )

    assert create_response.status_code == 201, create_response.text

    assessment_id = create_response.json()["id"]

    response = client.get(
        "/api/assessments?limit=100"
    )

    assert response.status_code == 200

    result = response.json()

    assert result["count"] == len(result["assessments"])

    assessment_ids = [
        item["id"]
        for item in result["assessments"]
    ]

    assert assessment_id in assessment_ids


def test_missing_assessment(database_client):
    client, session = database_client

    response = client.get(
        f"/api/assessments/{uuid4()}"
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Assessment not found."


def test_invalid_assessment_features(
    database_client,
    sample_features
):
    client, session = database_client

    payload = make_assessment_payload(sample_features)
    payload["features"].pop("TotalReimbursed")

    response = client.post(
        "/api/assessments",
        json=payload
    )

    assert response.status_code == 422


def test_blank_provider_id(database_client, sample_features):
    client, session = database_client

    payload = make_assessment_payload(sample_features)
    payload["provider_id"] = "   "

    response = client.post(
        "/api/assessments",
        json=payload
    )

    assert response.status_code == 422


def test_invalid_history_limit(database_client):
    client, session = database_client

    response = client.get(
        "/api/assessments?limit=101"
    )

    assert response.status_code == 422


def test_database_record_consistency(
    database_client,
    sample_features
):
    client, session = database_client

    payload = make_assessment_payload(sample_features)

    response = client.post(
        "/api/assessments",
        json=payload
    )

    assert response.status_code == 201, response.text

    result = response.json()

    statement = select(Assessment).where(
        Assessment.id == result["id"]
    )

    saved = session.scalar(statement)

    assert saved is not None
    assert saved.model_score == result["model_score"]
    assert saved.risk_score == result["risk_score"]
    assert saved.risk_category == result["risk_category"]
    assert saved.predicted_label == result["predicted_label"]
    assert saved.features == payload["features"]
    assert saved.explanation == result["explanation"]
