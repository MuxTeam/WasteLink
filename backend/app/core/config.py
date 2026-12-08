from pathlib import Path
from typing import Literal

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import make_url


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[3] / ".env", extra="ignore"
    )
    database_url: str = "postgresql+psycopg://wastelink:localdev@localhost:5432/wastelink"
    cors_origins: list[str] = Field(default_factory=lambda: ["http://localhost:5173"])
    environment: Literal["development", "test", "production"] = "development"
    fixture_mode: bool = False

    @field_validator("database_url")
    @classmethod
    def postgres_only(cls, value: str) -> str:
        if make_url(value).drivername != "postgresql+psycopg":
            raise ValueError("DATABASE_URL must use postgresql+psycopg")
        return value

    @model_validator(mode="after")
    def production_data_only(self):
        if self.environment == "production" and self.fixture_mode:
            raise ValueError("Fixture mode is prohibited in production")
        return self


settings = Settings()
