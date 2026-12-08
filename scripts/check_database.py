"""Runtime integration check; requires migrated PostgreSQL/PostGIS, never SQLite."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
from app.core.database import engine
from sqlalchemy import text

with engine.begin() as connection:
    version = connection.execute(text("SELECT PostGIS_Version()")).scalar_one()
    revision = connection.execute(
        text("SELECT version_num FROM alembic_version")
    ).scalar_one()
    assert revision == "0001"
    assert connection.execute(text("SELECT count(*) FROM facilities")).scalar_one() == 0
    indexes = connection.execute(
        text("SELECT indexname FROM pg_indexes WHERE tablename='facilities'")
    )
    assert "ix_facilities_location" in {row[0] for row in indexes}
    distance = connection.execute(
        text("""SELECT ST_Distance(
        ST_SetSRID(ST_MakePoint(6.77,51.22),4326)::geography,
        ST_SetSRID(ST_MakePoint(6.96,50.94),4326)::geography)""")
    ).scalar_one()
    assert 30_000 < distance < 40_000
    print(
        f"PASS: PostGIS {version}; migration {revision}; spatial index; geodesic distance."
    )
