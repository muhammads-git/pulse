"""Executes HTTP checks for configured endpoints."""

import time
from datetime import datetime, timezone

import httpx

from app.core.database import AsyncSessionLocal
from app.modules.endpoints.models import Endpoint
from app.modules.monitoring.models import CheckOutcome, CheckResult


async def execute_endpoint_check(
    endpoint: Endpoint,
    client: httpx.AsyncClient,
) -> None:
    started_at = datetime.now(timezone.utc)
    started_monotonic = time.perf_counter()
    response: httpx.Response | None = None
    error_type: str | None = None
    outcome = CheckOutcome.SUCCESS

    try:
        response = await client.request(
            method=endpoint.method,
            url=endpoint.url,
            headers=endpoint.headers,
            params=endpoint.query_params,
            timeout=endpoint.timeout,
        )
    except httpx.TimeoutException as exc:
        outcome = CheckOutcome.TIMEOUT
        error_type = type(exc).__name__
    except httpx.RequestError as exc:
        outcome = CheckOutcome.CONNECTION_ERROR
        error_type = type(exc).__name__

    completed_at = datetime.now(timezone.utc)
    duration_ms = (time.perf_counter() - started_monotonic) * 1000

    check_result = CheckResult(
        endpoint_id=endpoint.id,
        started_at=started_at,
        completed_at=completed_at,
        duration_ms=duration_ms,
        method=endpoint.method,
        status_code=response.status_code if response is not None else None,
        outcome=outcome,
        error_type=error_type,
        content_type=response.headers.get("content-type") if response is not None else None,
    )

    async with AsyncSessionLocal() as session:
        session.add(check_result)
        await session.commit()
