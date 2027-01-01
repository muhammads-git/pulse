import httpx
import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.modules.auth.models import User
from app.modules.endpoints.models import Endpoint
from app.modules.monitoring import executor
from app.modules.monitoring.models import CheckOutcome, CheckResult


async def create_endpoint(db_session: AsyncSession) -> Endpoint:
    user = User(email="executor@example.com", hashed_password="not-a-real-hash")
    endpoint = Endpoint(
        user=user,
        name="Executor test API",
        url="https://api.example.com/check",
        method="GET",
        check_interval=60,
        timeout=5,
        expected_status_codes=[200],
        headers={"X-Test": "configured"},
        query_params={"region": "test"},
    )
    db_session.add(endpoint)
    await db_session.commit()
    await db_session.refresh(endpoint)
    return endpoint


@pytest.mark.asyncio
async def test_response_persists_even_when_status_is_unexpected(
    db_session: AsyncSession,
    session_factory: async_sessionmaker[AsyncSession],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    endpoint = await create_endpoint(db_session)
    monkeypatch.setattr(executor, "AsyncSessionLocal", session_factory)
    observed_request: httpx.Request | None = None

    async def respond(request: httpx.Request) -> httpx.Response:
        nonlocal observed_request
        observed_request = request
        return httpx.Response(
            status_code=503,
            headers={"content-type": "application/problem+json"},
            content=b"body is intentionally not persisted",
        )

    async with httpx.AsyncClient(transport=httpx.MockTransport(respond)) as client:
        await executor.execute_endpoint_check(endpoint, client)

    assert observed_request is not None
    assert observed_request.method == "GET"
    assert observed_request.url.params["region"] == "test"
    assert observed_request.headers["X-Test"] == "configured"

    result = await db_session.scalar(select(CheckResult))
    assert result is not None
    assert result.endpoint_id == endpoint.id
    assert result.method == "GET"
    assert result.status_code == 503
    assert result.content_type == "application/problem+json"
    assert result.outcome == CheckOutcome.SUCCESS
    assert result.error_type is None
    assert result.completed_at is not None
    assert result.duration_ms is not None
    assert result.duration_ms >= 0


@pytest.mark.asyncio
@pytest.mark.parametrize(
    ("exception_type", "outcome"),
    [
        (httpx.ReadTimeout, CheckOutcome.TIMEOUT),
        (httpx.ConnectError, CheckOutcome.CONNECTION_ERROR),
    ],
)
async def test_request_exceptions_persist_without_response_fields(
    db_session: AsyncSession,
    session_factory: async_sessionmaker[AsyncSession],
    monkeypatch: pytest.MonkeyPatch,
    exception_type: type[httpx.RequestError],
    outcome: CheckOutcome,
) -> None:
    endpoint = await create_endpoint(db_session)
    monkeypatch.setattr(executor, "AsyncSessionLocal", session_factory)

    async def fail(request: httpx.Request) -> httpx.Response:
        raise exception_type("request failed", request=request)

    async with httpx.AsyncClient(transport=httpx.MockTransport(fail)) as client:
        await executor.execute_endpoint_check(endpoint, client)

    result = await db_session.scalar(select(CheckResult))
    assert result is not None
    assert result.endpoint_id == endpoint.id
    assert result.outcome == outcome
    assert result.error_type == exception_type.__name__
    assert result.status_code is None
    assert result.content_type is None
    assert result.completed_at is not None
    assert result.duration_ms is not None
    assert result.duration_ms >= 0
