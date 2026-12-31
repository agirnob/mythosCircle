"""Public acquisition never grants campaign or inference access."""

import pytest
from sqlalchemy import select

from app.api import acquisition as api
from app.store import models
from app.store.db import session_scope


@pytest.fixture(autouse=True)
def isolated(monkeypatch, tmp_path):
    monkeypatch.setenv("MYTHOSCIRCLE_DB", f"sqlite:///{tmp_path}/acquisition.db")
    monkeypatch.delenv("MYTHOSCIRCLE_SETUP_AVAILABLE", raising=False)
    for limiter in (api._limiter, api._forms, api._global):
        limiter.reset()


def event(**overrides):
    return {"name": "demo_opened", "visitor": "a" * 32, "consent": True, **overrides}


def test_events_require_consent_and_reject_private_properties(client):
    assert client.post("/api/public/events", json=event(consent=False)).status_code == 422
    assert client.post("/api/public/events", json=event(prompt="secret lore")).status_code == 422
    assert client.post("/api/public/events", json=event(name="arbitrary")).status_code == 422
    assert (
        client.post("/api/public/events", json=event(source="someone@example.com")).status_code
        == 422
    )
    assert client.post("/api/public/events", json=event(source="newsletter")).status_code == 204
    with session_scope() as session:
        rows = session.scalars(select(models.AcquisitionEvent)).all()
        assert len(rows) == 1
        assert rows[0].source == "newsletter"
    from app.store import acquisition

    assert acquisition.report()["meaningful_visitors"] == 0
    assert (
        client.post("/api/public/events", json=event(name="demo_entity_viewed")).status_code == 204
    )
    assert acquisition.report()["meaningful_visitors"] == 1


def test_body_limit_and_cross_site_rejection(client):
    response = client.post("/api/public/events", content=b"x" * 8193)
    assert response.status_code == 413
    assert response.json()["code"] == "payload_too_large"
    assert (
        client.post(
            "/api/public/events", json=event(), headers={"Sec-Fetch-Site": "cross-site"}
        ).status_code
        == 403
    )


def test_forms_closed_by_default_validated_rate_limited_and_private(client, monkeypatch):
    payload = {"kind": "setup", "name": "GM", "contact": "gm@example.com", "consent": True}
    assert client.get("/api/public/config").json() == {"setup_available": False}
    assert client.post("/api/public/requests", json=payload).status_code == 409
    monkeypatch.setenv("MYTHOSCIRCLE_SETUP_AVAILABLE", "true")
    assert (
        client.post("/api/public/requests", json={**payload, "consent": False}).status_code == 422
    )
    assert (
        client.post("/api/public/requests", json={**payload, "website": "spam"}).status_code == 201
    )
    assert client.post("/api/public/requests", json=payload).status_code == 201
    assert client.get("/api/admin/acquisition/requests").status_code == 401
    assert client.get("/api/admin/acquisition").status_code == 401
    with session_scope() as session:
        rows = session.scalars(select(models.AcquisitionRequest)).all()
        assert len(rows) == 1
        assert "website" not in rows[0].payload
    for _ in range(2):
        client.post("/api/public/requests", json=payload)
    assert client.post("/api/public/requests", json=payload).status_code == 429


def test_public_demo_does_not_open_campaigns_or_inference(client):
    assert client.get("/api/campaigns").status_code == 401
    assert client.get("/api/campaigns/demo/export").status_code == 401
    assert (
        client.post(
            "/api/jobs",
            json={"campaign_id": "demo", "kind": "generate", "payload": {"ask": "anything"}},
        ).status_code
        == 401
    )
    assert (
        client.post(
            "/api/public/requests",
            json={"kind": "feedback", "message": "Useful relationships", "consent": True},
        ).status_code
        == 201
    )


def test_expiry_and_admin_authorization(client):
    from app.core.ids import new_id
    from app.store import acquisition

    with session_scope() as session:
        session.add(
            models.AcquisitionEvent(
                id=new_id(),
                name="demo_opened",
                visitor="b" * 32,
                source="",
                medium="",
                campaign="",
                registered=False,
                created_at="2000-01-01T00:00:00+00:00",
            )
        )
        session.add(
            models.AcquisitionRequest(
                id=new_id(),
                kind="feedback",
                payload={"message": "expired"},
                created_at="2000-01-01T00:00:00+00:00",
            )
        )
    acquisition.prune()
    assert acquisition.requests() == []
    assert acquisition.report()["events"] == []
    result = client.post(
        "/api/auth/register", json={"email": "gm@example.com", "password": "password-123"}
    )
    assert result.status_code == 201
    assert client.get("/api/admin/acquisition").status_code == 403
    client.app.state.admin_account_ids = {result.json()["id"]}
    assert client.get("/api/admin/acquisition").status_code == 200
    assert client.get("/api/admin/acquisition/requests").headers["cache-control"] == "no-store"
