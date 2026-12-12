"""Application entry point.

Run locally:
    uv run --directory backend uvicorn app.main:app --host 127.0.0.1 --port 8000
"""

import asyncio
import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from starlette.middleware.base import RequestResponseEndpoint
from starlette.responses import Response

from app.api import (
    acquisition,
    admin,
    auth,
    campaigns,
    candidates,
    characters,
    edges,
    entities,
    exports,
    health,
    jobs,
    journal,
    media,
    ws,
)
from app.core.errors import register_error_handlers
from app.core.logging_setup import setup_logging
from app.core.public_intake import PublicIntakeLimit
from app.core.settings import admin_account_ids, cookie_secure_override
from app.pipeline.worker import worker_loop
from app.store import acquisition as acquisition_store
from app.store import demo, init_app_db
from app.store.jobs import recover_stale_running

#: Set to "1" in the test environment to disable the background worker.
TESTING_ENV = "MYTHOSCIRCLE_TESTING"


@asynccontextmanager
async def lifespan(application: FastAPI) -> AsyncIterator[None]:
    """Start the queue's WebSocket broadcaster and the queue worker.

    The hub must be up before the worker claims anything — completions
    broadcast immediately. Teardown stops the worker first (an in-flight
    job finishes; the stop event is checked between jobs), then the hub.

    Under ``MYTHOSCIRCLE_TESTING=1`` the worker is NOT started: the
    contract tests drive transitions deterministically themselves, and an
    uncontrolled 0.2s drainer would race their exact-frame assertions
    (review round 1). The worker's behavior is covered by its own tests.
    """
    await ws.hub.start()
    worker_stop = asyncio.Event()
    worker = None
    acquisition_store.prune()
    demo.prune()

    async def prune_acquisition() -> None:
        while not worker_stop.is_set():
            try:
                await asyncio.wait_for(worker_stop.wait(), timeout=3600)
            except TimeoutError:
                await asyncio.to_thread(acquisition_store.prune)
                await asyncio.to_thread(demo.prune)

    cleanup = asyncio.create_task(prune_acquisition())
    if os.environ.get(TESTING_ENV) != "1":
        worker = asyncio.create_task(worker_loop(worker_stop), name="jobs-worker")
    try:
        yield
    finally:
        worker_stop.set()
        await cleanup
        if worker is not None:
            await asyncio.gather(worker, return_exceptions=True)
        await ws.hub.stop()


def create_app() -> FastAPI:
    """Build the FastAPI application (app factory)."""
    application = FastAPI(title="mythosCircle API", version="0.1.0", lifespan=lifespan)

    @application.middleware("http")
    async def private_admin_responses(
        request: Request, call_next: RequestResponseEndpoint
    ) -> Response:
        response = await call_next(request)
        if request.url.path.startswith("/api/admin/"):
            response.headers["Cache-Control"] = "no-store"
        return response

    application.add_middleware(PublicIntakeLimit)
    setup_logging()  # JSON-lines file logging first — every handler logs structured
    register_error_handlers(application)
    # Fail boot loudly on a garbage MYTHOSCIRCLE_COOKIE_SECURE (spec-6-4):
    # the tri-state reader's ValueError surfaces at construction, never as
    # a per-request 500 from _set_session_cookie on every login/register.
    cookie_secure_override()
    application.state.admin_account_ids = admin_account_ids()
    init_app_db()  # world store: schema + WAL, idempotent
    recover_stale_running()  # AR11: re-queue a crashed worker's running job
    application.include_router(acquisition.router)
    application.include_router(auth.router)
    application.include_router(admin.router)
    application.include_router(campaigns.router)
    application.include_router(health.router)
    application.include_router(jobs.router)
    application.include_router(ws.router)
    application.include_router(entities.router)
    application.include_router(journal.router)
    application.include_router(edges.router)
    application.include_router(exports.router)
    application.include_router(candidates.router)
    application.include_router(characters.router)
    application.include_router(media.router)
    return application


app = create_app()
