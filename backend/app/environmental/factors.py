from datetime import date
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import BaseModel, Field, HttpUrl, StringConstraints

from app.schemas.contracts import Evidence

NonNegative = Annotated[Decimal, Field(ge=0, max_digits=24, decimal_places=12)]
Description = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)]


class TransportFactor(BaseModel):
    value: NonNegative
    unit: Literal["kg_CO2e_per_tonne_km"]
    source_url: HttpUrl
    reporting_date: date
    geography: Description
    scope: Description

    def evidence(self) -> Evidence:
        return Evidence(
            reliability="sourced",
            source_url=self.source_url,
            reporting_date=self.reporting_date,
            limitations=[
                "Factor and applicability supplied by the scenario author.",
                f"Geography: {self.geography}",
                f"Scope: {self.scope}",
                "Unit: kg CO₂e per tonne-kilometre.",
            ],
        )
