"""Acquisition writes stay outside world revisions and private campaign data."""

from datetime import UTC, datetime, timedelta
from typing import Any

from sqlalchemy import delete, func, select

from app.core import ids
from app.store import models
from app.store.db import session_scope


def _now() -> str:
    return datetime.now(UTC).isoformat()


def prune() -> None:
    with session_scope() as session:
        for table, days in ((models.AcquisitionEvent, 90), (models.AcquisitionRequest, 30)):
            cutoff = (datetime.now(UTC) - timedelta(days=days)).isoformat()
            session.execute(delete(table).where(table.created_at < cutoff))


def record_event(payload: dict[str, Any]) -> None:
    with session_scope() as session:
        session.add(models.AcquisitionEvent(id=ids.new_id(), created_at=_now(), **payload))


def save_request(kind: str, payload: dict[str, Any]) -> None:
    with session_scope() as session:
        session.add(
            models.AcquisitionRequest(
                id=ids.new_id(), kind=kind, payload=payload, created_at=_now()
            )
        )


def report() -> dict[str, Any]:
    """Unique visitors per event/source and observed consented retention cohorts."""
    prune()
    with session_scope() as session:
        counts = session.execute(
            select(
                models.AcquisitionEvent.name,
                func.count(),
                func.count(func.distinct(models.AcquisitionEvent.visitor)),
            ).group_by(models.AcquisitionEvent.name)
        ).all()
        sources = session.execute(
            select(
                models.AcquisitionEvent.source,
                models.AcquisitionEvent.medium,
                models.AcquisitionEvent.campaign,
                func.count(func.distinct(models.AcquisitionEvent.visitor)),
            )
            .group_by(
                models.AcquisitionEvent.source,
                models.AcquisitionEvent.medium,
                models.AcquisitionEvent.campaign,
            )
            .order_by(func.count().desc())
            .limit(100)
        ).all()
        rows = (
            session.execute(
                select(models.AcquisitionEvent)
                .order_by(models.AcquisitionEvent.created_at)
                .limit(100_000)
            )
            .scalars()
            .all()
        )
    visits: dict[str, set[str]] = {}
    first_result: list[float] = []
    measured: set[str] = set()
    starts: dict[str, datetime] = {}
    meaningful = {
        "demo_entity_viewed",
        "demo_question_completed",
        "world_created",
        "first_entity_created",
        "first_relationship_created",
    }
    for row in rows:
        stamp = datetime.fromisoformat(row.created_at)
        starts.setdefault(row.visitor, stamp)
        if row.name in meaningful and row.visitor not in measured:
            measured.add(row.visitor)
            first_result.append((stamp - starts[row.visitor]).total_seconds())
        if row.registered:
            visits.setdefault(row.visitor, set()).add(stamp.date().isoformat())
    today = datetime.now(UTC).date()
    retention = {}
    for day in (1, 7, 30):
        eligible = returned = 0
        for dates in visits.values():
            first = datetime.fromisoformat(min(dates)).date()
            if (today - first).days >= day:
                eligible += 1
                returned += (first + timedelta(days=day)).isoformat() in dates
        retention[str(day)] = {"eligible": eligible, "returned": returned}
    first_result.sort()
    return {
        "observed_visitors": len(starts),
        "meaningful_visitors": len(measured),
        "events": [{"name": n, "total": t, "visitors": v} for n, t, v in counts],
        "sources": [
            {"source": s, "medium": m, "campaign": c, "visitors": v} for s, m, c, v in sources
        ],
        "retention_days": retention,
        "weekly_active_registered_visitors": sum(
            any(d >= (today - timedelta(days=6)).isoformat() for d in dates)
            for dates in visits.values()
        ),
        "median_seconds_to_first_result": first_result[len(first_result) // 2]
        if first_result
        else None,
        "cohort_event_limit": 100_000,
    }


def requests() -> list[dict[str, Any]]:
    prune()
    with session_scope() as session:
        rows = (
            session.execute(
                select(models.AcquisitionRequest)
                .order_by(models.AcquisitionRequest.created_at.desc())
                .limit(100)
            )
            .scalars()
            .all()
        )
        return [
            {"id": r.id, "kind": r.kind, "created_at": r.created_at, "payload": r.payload}
            for r in rows
        ]
