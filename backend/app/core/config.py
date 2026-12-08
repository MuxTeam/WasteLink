from pathlib import Path
from typing import Literal

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[3] / ".env", extra="ignore"
    )
    facility_file: Path = Path(__file__).resolve().parents[3] / "data/processed/facilities.json"
    cors_origins: list[str] = Field(default_factory=lambda: ["http://localhost:5173"])
    environment: Literal["development", "test", "production"] = "development"
    fixture_mode: bool = False

    @model_validator(mode="after")
    def production_data_only(self):
        if self.environment == "production" and self.fixture_mode:
            raise ValueError("Fixture mode is prohibited in production")
        return self


settings = Settings()
