"""The demo uses real campaign endpoints with isolated, temporary ownership."""

from contextlib import closing

from fastapi.testclient import TestClient
from sqlalchemy import update
from test_direct_character import _record, _sheet

from app.pipeline.worker import run_next_job
from app.store import demo, models
from app.store.db import session_scope


def test_demo_overview_world_and_sandbox(tmp_path, monkeypatch):
    from app.main import create_app

    monkeypatch.setenv("MYTHOSCIRCLE_DB", f"sqlite:///{tmp_path}/demo.db")
    app = create_app()
    with TestClient(app) as guest, closing(TestClient(app)) as second:
        first = guest.post("/api/public/demo")
        assert first.status_code == 200, first.text
        cid = first.json()["demo_campaign_id"]
        assert guest.post("/api/public/demo").json()["demo_campaign_id"] == cid
        other = second.post("/api/public/demo").json()["demo_campaign_id"]
        assert other != cid
        overview = guest.get(f"/api/campaigns/{cid}/export")
        assert overview.status_code == 200
        assert len(overview.json()["entities"]) == 42
        assert overview.json()["edges"]
        assert guest.get(f"/api/campaigns/{other}/export").status_code == 404
        assert guest.get(f"/api/campaigns/{cid}/play-sessions").status_code == 200
        assert guest.post("/api/campaigns/generic", json={}).status_code == 403
        assert guest.get("/api/admin/acquisition").status_code == 403
        blocked = guest.post("/api/jobs", json={"campaign_id": cid, "kind": "image", "payload": {}})
        assert blocked.status_code == 422
        response = guest.post(
            "/api/jobs",
            json={
                "campaign_id": cid,
                "kind": "generate",
                "payload": {"ask": "A river pilot"},
            },
        )
        assert response.status_code == 201, response.text
        assert response.json()["max_llm_calls"] == 0

        def unexpected_provider(*args, **kwargs):
            raise AssertionError("The demo must never call an inference provider.")

        assert run_next_job(provider=unexpected_provider) == response.json()["id"]
        proposals = guest.get(f"/api/campaigns/{cid}/candidates").json()["candidates"]
        assert proposals[0]["payload"]["name"] == "Nell Underbridge"
        accepted = guest.post(f"/api/campaigns/{cid}/candidates/{proposals[0]['id']}/accept")
        assert accepted.status_code == 200, accepted.text
        assert len(guest.get(f"/api/campaigns/{cid}/export").json()["entities"]) == 43
        assert len(second.get(f"/api/campaigns/{other}/export").json()["entities"]) == 42
        manual = guest.post(
            "/api/characters",
            json={
                "campaign_id": cid,
                "characters": [_sheet(_record(name="My Custom Scout"))],
            },
        )
        assert manual.status_code == 202, manual.text
        assert run_next_job(provider=unexpected_provider) == manual.json()["job_id"]
        saved = guest.get(f"/api/campaigns/{cid}/export").json()["entities"]
        assert any(entity["name"] == "My Custom Scout" for entity in saved)
        with session_scope() as session:
            session.execute(
                update(models.DemoWorkspace)
                .where(models.DemoWorkspace.campaign_id == cid)
                .values(expires_at="2000-01-01T00:00:00Z")
            )
        demo.prune()
        assert guest.get("/api/auth/me").status_code == 401
        assert second.get("/api/auth/me").status_code == 200
