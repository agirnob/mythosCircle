"""Provision and expire isolated samples using the normal world store."""

import hashlib
import json
import secrets
from datetime import UTC, datetime, timedelta
from functools import lru_cache
from pathlib import Path
from typing import Any

from sqlalchemy import delete, func, select

from app.core import ids, time
from app.store import models
from app.store.campaigns import delete_campaign
from app.store.commit import _commit
from app.store.db import session_scope
from app.store.journal import _create_entry, _create_session

TTL_SECONDS = 2 * 60 * 60
MAX_WORKSPACES = 100
DEMO_DOMAIN = "@demo.mythoscircle.invalid"


class DemoCapacityError(Exception):
    pass


@lru_cache(maxsize=1)
def _fixture() -> dict[str, Any]:
    return json.loads(Path(__file__).with_name("demo-world.json").read_text(encoding="utf-8"))


def start() -> tuple[str, models.Account, models.DemoWorkspace]:
    token = secrets.token_urlsafe(32)
    now = time.now()
    expires = time.to_utc_iso(datetime.now(UTC) + timedelta(seconds=TTL_SECONDS))
    account_id, campaign_id = ids.new_id(), ids.new_id()
    fixture = _fixture()
    with session_scope() as session:
        count = session.scalar(select(func.count()).select_from(models.DemoWorkspace))
        if count is not None and count >= MAX_WORKSPACES:
            raise DemoCapacityError
        account = models.Account(
            id=account_id,
            email=account_id.lower() + DEMO_DOMAIN,
            password_hash="!demo-only",
            created_at=now,
        )
        session.add(account)
        session.flush()
        session.add(
            models.Campaign(
                id=campaign_id,
                owner_id=account_id,
                title="The Ember Vale",
                description=(
                    "The crown owes the merchant guild. The guard found weapons in its "
                    "grain wagons. Your party has a hearing to prepare for."
                ),
                theme="High Fantasy",
                custom_lore="",
                created_at=now,
            )
        )
        session.flush()
        workspace = models.DemoWorkspace(
            account_id=account_id, campaign_id=campaign_id, expires_at=expires
        )
        session.add_all(
            [
                workspace,
                models.LoginSession(
                    id=ids.new_id(),
                    account_id=account_id,
                    token_hash=hashlib.sha256(token.encode()).hexdigest(),
                    created_at=now,
                    expires_at=expires,
                ),
            ]
        )
        remapped = {row["id"]: ids.new_id() for row in fixture["entities"]}
        named = {row["name"]: remapped[row["id"]] for row in fixture["entities"]}
        entities = []
        for record in fixture["entities"]:
            kind = record["kind"]
            data = {"description": record["description"]}
            if kind == "character":
                data.update(
                    role="NPC",
                    class_profession=record["description"],
                    goals=record["detail"],
                    secret=record["secret"],
                )
            elif kind == "faction":
                data.update(doctrine=record["detail"], assets=record["secret"])
            else:
                data.update(inhabitants=record["detail"], whats_hidden=record["secret"])
            entities.append(
                models.EntityInput(
                    kind=kind,
                    name=record["name"],
                    text=record["description"],
                    data=data,
                    id=remapped[record["id"]],
                )
            )
        edge_types = {"member of": "member_of", "found at": "located_in", "operates at": "bases_at"}
        edges = [
            models.EdgeInput(
                src=remapped[edge["source"]],
                dst=remapped[edge["target"]],
                type=edge_types.get(edge["label"], "relationship"),
                reason=edge["label"],
            )
            for edge in fixture["edges"]
        ]
        _commit(session, campaign_id, entities, edges, None, allow_orphans=False)
        session.flush()
        for index, record in enumerate(fixture["history"], start=1):
            play = _create_session(
                session,
                campaign_id,
                title=record["title"].split(" · ")[-1],
                play_date=f"2026-01-{index:02d}",
            )
            session.flush()
            context = record["text"] + "\n\n"
            refs = []
            for name in record["refs"]:
                token_text = "@" + name
                start_at = len(context)
                context += token_text + "  "
                refs.append(
                    {
                        "entity_id": named[name],
                        "field": "context",
                        "label": name,
                        "token": token_text,
                        "start": start_at,
                        "end": start_at + len(token_text),
                    }
                )
            _create_entry(
                session,
                campaign_id,
                session_id=play.id,
                headline=record["title"],
                context=context.rstrip(),
                references=refs,
                request_key=ids.new_id(),
            )
            session.flush()
    return token, account, workspace


def for_account(account_id: str) -> models.DemoWorkspace | None:
    with session_scope() as session:
        return session.get(models.DemoWorkspace, account_id)


def prune() -> None:
    with session_scope() as session:
        expired = session.scalars(
            select(models.DemoWorkspace).where(models.DemoWorkspace.expires_at <= time.now())
        ).all()
    for workspace in expired:
        delete_campaign(workspace.account_id, workspace.campaign_id)
        with session_scope() as session:
            session.execute(
                delete(models.LoginSession).where(
                    models.LoginSession.account_id == workspace.account_id
                )
            )
            session.execute(
                delete(models.DemoWorkspace).where(
                    models.DemoWorkspace.account_id == workspace.account_id
                )
            )
            session.execute(delete(models.Account).where(models.Account.id == workspace.account_id))
