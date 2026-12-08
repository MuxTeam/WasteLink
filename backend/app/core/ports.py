"""In-process boundaries. Adapters must preserve evidence and units; no hidden I/O."""

from collections.abc import Sequence
from typing import Protocol

from app.schemas.contracts import (
    AnalysisResult,
    Facility,
    Opportunity,
    RouteRequest,
    RouteResult,
    ScenarioInput,
)


class DataEngine(Protocol):
    def import_source(self, source_id: str, checksum: str) -> AnalysisResult: ...


class IntelligenceEngine(Protocol):
    def profile(self, facility: Facility) -> AnalysisResult: ...


class MatchingEngine(Protocol):
    def discover(self, facility_ids: Sequence[str]) -> Sequence[Opportunity]: ...


class LogisticsEngine(Protocol):
    def route(self, request: RouteRequest) -> RouteResult: ...


class EconomicEngine(Protocol):
    def evaluate(self, scenario: ScenarioInput, route: RouteResult) -> AnalysisResult: ...


class EnvironmentalEngine(Protocol):
    def evaluate(self, scenario: ScenarioInput, route: RouteResult) -> AnalysisResult: ...
