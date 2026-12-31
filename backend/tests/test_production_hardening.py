from pathlib import Path

from fastapi.testclient import TestClient
from sqlalchemy import create_engine, func, select
from sqlalchemy.orm import sessionmaker

from app.db.base import Base
from app.models.salon import Appointment, Customer, Service
from app.services.seed import seed_database


def test_security_headers_present(client: TestClient) -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.headers["x-content-type-options"] == "nosniff"
    assert response.headers["x-frame-options"] == "DENY"
    assert response.headers["referrer-policy"] == "strict-origin-when-cross-origin"


def test_login_rate_limiting(client: TestClient) -> None:
    for _ in range(10):
        resp = client.post(
            "/api/v1/auth/login",
            json={"email": "admin@unicuts.local", "password": "wrong"},
        )
        assert resp.status_code == 401

    blocked = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@unicuts.local", "password": "wrong"},
    )
    assert blocked.status_code == 429
    assert "Retry-After" in blocked.headers


def test_production_seed_omits_demo_operations(tmp_path: Path) -> None:
    engine = create_engine(
        f"sqlite:///{tmp_path / 'prod_seed.db'}",
        connect_args={"check_same_thread": False},
    )
    SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as session:
        seed_database(session, include_demo_operations=False)
        assert (session.scalar(select(func.count(Service.id))) or 0) == 7
        assert (session.scalar(select(func.count(Appointment.id))) or 0) == 0
        assert (session.scalar(select(func.count(Customer.id))) or 0) == 0

    engine.dispose()
