"""Canned Ask the World results, with no access to a model provider."""

from typing import Any

from app.store import models
from app.store.candidates import discard_candidates, stage_candidates
from app.store.db import session_scope
from app.store.jobs import JobStateConflictError, complete_job
from app.store.read import world_state

SAMPLES: dict[str, dict[str, Any]] = {
    "character": {
        "name": "Nell Underbridge",
        "role": "NPC",
        "level_cr": "Commoner",
        "race_type": "Human",
        "class_profession": "River pilot",
        "alignment": "Neutral",
        "appearance": "A waxed river coat with brass buttons and ink-stained cuffs.",
        "personality": "Plain-spoken, observant, and slow to promise anything.",
        "background": "She charted a second crossing after the winter flood.",
        "goals": "Keep the river routes open to families who cannot pay the toll.",
        "relationships": "The Royal Guard checks her passenger lists.",
        "secret": "She kept a copy of a manifest that lists an empty barge as fully loaded.",
        "rumor": "A customs clerk pays her to leave the lanterns unlit.",
        "party_hook": "Nell offers to pilot the party upstream if they inspect the cargo manifest.",
        "voice_style": "Short sentences with a deliberate pause before names.",
        "catchphrases": "The river keeps its own accounts.",
        "world_integration": {
            "reputation": "Dependable in bad weather.",
            "factions": "Trades with the River Wardens.",
            "current_location": "The river road below Crownwatch Keep.",
            "reaction_matrix": "The Guard will ask her what she saw on the night of the crossing.",
            "on_defeat": "The manifest passes to the junior deckhand.",
        },
    },
    "faction": {
        "name": "The Low Ferry Cooperative",
        "description": "A handful of pilots who share boats, food, and the cost of river repairs.",
        "doctrine": "A crossing should stay open even for people who cannot afford a toll.",
        "assets": "Two shallow skiffs, a workshop, and a ledger of crossings.",
    },
    "place": {
        "name": "The Flood Lantern",
        "description": "A disused signal tower with a clear view of the river road.",
        "inhabitants": "Passing ferry crews shelter on the ground floor.",
        "whats_hidden": "The lamp keeper left a second copy of the crossing log in the stairwell.",
    },
}


def is_demo_job(job: models.Job) -> bool:
    if not job.campaign_id:
        return False
    with session_scope() as session:
        campaign = session.get(models.Campaign, job.campaign_id)
        return (
            campaign is not None
            and session.get(models.DemoWorkspace, campaign.owner_id) is not None
        )


def run_sample_ask(job: models.Job) -> None:
    kind = job.payload.get("entity_kind", "character")
    with session_scope() as session:
        current = session.get(models.Job, job.id)
        if current is None or current.state != "running":
            return
        entities, _ = world_state(session, job.campaign_id)
    anchor = next((entity for entity in entities if entity.name == "The Royal Guard"), entities[0])
    sample = {
        **SAMPLES[kind],
        "entity_kind": kind,
        "edges": [
            {
                "endpoint": anchor.id,
                "direction": "outbound",
                "type": "relationship",
                "counter": 1,
                "reason": "The guard records river traffic and follows unusual crossings.",
            }
        ],
    }
    rows = stage_candidates(job.campaign_id, job.id, [sample])
    try:
        complete_job(
            job.id,
            {
                "candidate_ids": [row.id for row in rows],
                "candidate_count": len(rows),
                "sample": True,
                "llm_calls": {},
            },
        )
    except JobStateConflictError:
        discard_candidates(job.id)
        raise
