
from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import DateTime, Float, Integer, JSON, String
from sqlalchemy.orm import Mapped, mapped_column

from backend.database import Base


class Assessment(Base):
    __tablename__ = "assessments"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid4())
    )

    provider_id: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True
    )

    model_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    model_score: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    risk_score: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    risk_category: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        index=True
    )

    predicted_label: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    classification_threshold: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    features: Mapped[dict] = mapped_column(
        JSON,
        nullable=False
    )

    explanation: Mapped[dict] = mapped_column(
        JSON,
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
        index=True
    )
