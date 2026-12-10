from datetime import date
from decimal import Decimal
from enum import StrEnum
from typing import Generic, TypeVar

from pydantic import BaseModel, Field, HttpUrl, model_validator

T = TypeVar("T")


class Reliability(StrEnum):
    SOURCED = "sourced"
    ESTIMATED = "estimated"
    UNVERIFIED = "unverified"
    FIXTURE = "fixture"


class Evidence(BaseModel):
    source_url: HttpUrl | None = None
    reporting_date: date | None = None
    reliability: Reliability
    limitations: list[str] = Field(default_factory=list)

    @model_validator(mode="after")
    def require_provenance(self):
        if self.reliability == Reliability.SOURCED and self.source_url is None:
            raise ValueError("Sourced evidence requires an original source URL")
        if self.reliability == Reliability.FIXTURE and self.source_url is not None:
            raise ValueError("Synthetic fixtures must not claim an original source")
        return self


class Facility(BaseModel):
    id: str
    name: str
    sector: str
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    evidence: Evidence


class Meta(BaseModel):
    request_id: str
    fixture: bool = False
    api_version: str = "v1"


class Envelope(BaseModel, Generic[T]):
    data: T
    meta: Meta


class ErrorDetail(BaseModel):
    code: str
    message: str


class ErrorEnvelope(BaseModel):
    error: ErrorDetail
    meta: Meta


class ScenarioInput(BaseModel):
    quantity_tonnes: Decimal = Field(gt=0, le=1000000)
    distance_km: Decimal = Field(ge=0, le=20000)
    currency: str = Field(default="EUR", pattern="^[A-Z]{3}$")
    assumptions: list[str] = Field(min_length=1)


class AnalysisResult(BaseModel):
    status: str = "not_implemented"
    evidence: list[Evidence] = Field(default_factory=list)
    limitations: list[str] = Field(default_factory=lambda: ["Engine reserved for later sprints"])


class RouteRequest(BaseModel):
    origin: Facility
    destination: Facility


class RouteResult(AnalysisResult):
    distance_km: Decimal | None = None
    duration_seconds: Decimal | None = None
    estimated_offline: bool = False


class Opportunity(AnalysisResult):
    producer_id: str
    consumer_id: str
    rule_id: str
    explanation: str
