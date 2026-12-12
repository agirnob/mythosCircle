"""Bounded public intake and guest workspace provisioning."""

import os
import threading
from typing import Annotated, Literal

from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response
from pydantic import BaseModel, ConfigDict, Field, StrictBool

from app.api.admin import get_admin_account
from app.api.auth import (
    COOKIE_NAME,
    AccountResponse,
    _account_response,
    _client_ip,
    _set_session_cookie,
)
from app.core.ratelimit import AttemptLimiter
from app.store import acquisition, demo, models
from app.store.auth import get_session_account

router = APIRouter()
_limiter = AttemptLimiter(max_attempts=120, window_seconds=3600)
_demo_starts = AttemptLimiter(max_attempts=80, window_seconds=3600)
_forms = AttemptLimiter(max_attempts=5, window_seconds=3600)
_global = AttemptLimiter(max_attempts=20_000, window_seconds=86400)
_lock = threading.Lock()

EventName = Literal[
    "landing_page_view",
    "hero_cta_clicked",
    "demo_opened",
    "demo_tour_started",
    "demo_tour_completed",
    "demo_entity_viewed",
    "demo_graph_opened",
    "demo_question_submitted",
    "demo_question_completed",
    "signup_started",
    "signup_completed",
    "world_creation_started",
    "world_created",
    "first_entity_created",
    "first_relationship_created",
    "onboarding_completed",
    "campaign_setup_requested",
    "feedback_submitted",
    "returning_user",
    "campaign_opened",
]


class Event(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: EventName
    visitor: str = Field(pattern=r"^[a-f0-9]{32}$")
    consent: Literal[True]
    registered: StrictBool = False
    source: str = Field(default="", max_length=40, pattern=r"^[a-zA-Z0-9_-]*$")
    medium: str = Field(default="", max_length=40, pattern=r"^[a-zA-Z0-9_-]*$")
    campaign: str = Field(default="", max_length=40, pattern=r"^[a-zA-Z0-9_-]*$")


class Intake(BaseModel):
    model_config = ConfigDict(extra="forbid")
    kind: Literal["setup", "feedback"]
    name: str = Field(default="", max_length=80)
    contact: str = Field(default="", max_length=160)
    system: str = Field(default="", max_length=80)
    duration: str = Field(default="", max_length=80)
    tools: str = Field(default="", max_length=160)
    size: str = Field(default="", max_length=80)
    message: str = Field(default="", max_length=1200)
    consent: Literal[True]
    website: str = Field(default="", max_length=200)


def _guard(request: Request, form: bool = False) -> None:
    # JSON-only API plus same-origin fetch metadata prevents cross-site form submissions.
    if request.headers.get("sec-fetch-site") == "cross-site":
        raise HTTPException(403, "Same-origin requests required.")
    limiter = _forms if form else _limiter
    key = _client_ip(request)
    with _lock:
        if not limiter.allowed(key) or not _global.allowed("all"):
            raise HTTPException(429, "Please try again later.", headers={"Retry-After": "3600"})
        limiter.record(key)
        _global.record("all")


@router.get("/api/public/config")
def config(response: Response) -> dict[str, bool]:
    response.headers["Cache-Control"] = "no-store"
    return {"setup_available": os.getenv("MYTHOSCIRCLE_SETUP_AVAILABLE", "false") == "true"}


@router.post("/api/public/events", status_code=204)
def event(payload: Event, request: Request) -> Response:
    _guard(request)
    acquisition.prune()
    acquisition.record_event(payload.model_dump(exclude={"consent"}))
    return Response(status_code=204)


@router.post("/api/public/requests", status_code=201)
def intake(payload: Intake, request: Request) -> dict[str, str]:
    _guard(request, form=True)
    if payload.website:
        return {"message": "Thank you."}
    if payload.kind == "setup":
        if os.getenv("MYTHOSCIRCLE_SETUP_AVAILABLE", "false") != "true":
            raise HTTPException(409, "Campaign setup is not currently available.")
        if not payload.name.strip() or not payload.contact.strip():
            raise HTTPException(422, "Name and a contact method are required.")
    elif not payload.message.strip():
        raise HTTPException(422, "Please add your feedback.")
    acquisition.prune()
    acquisition.save_request(payload.kind, payload.model_dump(exclude={"website", "kind"}))
    return {"message": "Thank you. Your request has been saved."}


@router.get("/api/admin/acquisition")
def report(current: Annotated[models.Account, Depends(get_admin_account)]) -> dict:
    return acquisition.report()


@router.get("/api/admin/acquisition/requests")
def requests(current: Annotated[models.Account, Depends(get_admin_account)]) -> list[dict]:
    return acquisition.requests()


@router.post("/api/public/demo", response_model=AccountResponse)
def start_demo(
    request: Request,
    response: Response,
    token: Annotated[str | None, Cookie(alias=COOKIE_NAME)] = None,
) -> AccountResponse:
    response.headers["Cache-Control"] = "no-store"
    if request.headers.get("sec-fetch-site") == "cross-site":
        raise HTTPException(403, "Same-origin requests required.")
    current = get_session_account(token) if token else None
    if current:
        account = _account_response(current, request)
        if account.demo_campaign_id:
            return account
        raise HTTPException(409, "Sign out of your account to try the temporary demo.")
    # The proxy can aggregate visitors under one peer. Use a service-wide
    # creation limit and a separate cap on provisioned workspaces.
    with _lock:
        if not _demo_starts.allowed("all"):
            raise HTTPException(429, "The demo is busy. Please try again shortly.")
        _demo_starts.record("all")
    try:
        raw_token, account, _workspace = demo.start()
    except demo.DemoCapacityError as exc:
        raise HTTPException(429, "The demo is busy. Please try again shortly.") from exc
    _set_session_cookie(
        response, raw_token, secure=request.url.scheme == "https", max_age=demo.TTL_SECONDS
    )
    return _account_response(account, request)
