from datetime import datetime, timedelta, timezone
from uuid import UUID

import pytest
from httpx import AsyncClient
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.auth.models import Session, User
from app.modules.auth.routes import CSRF_HEADER, CSRF_COOKIE, SESSION_COOKIE
from app.modules.auth.service import hash_session_token
from app.modules.endpoints.models import Endpoint


PASSWORD = "CorrectHorseBattery123!"


async def csrf_header(client: AsyncClient) -> dict[str, str]:
    response = await client.get("/auth/csrf")
    assert response.status_code == 200
    return {CSRF_HEADER: response.json()["csrf_token"]}


async def register(client: AsyncClient, email: str) -> dict:
    headers = await csrf_header(client)
    response = await client.post(
        "/auth/register",
        json={"email": email, "password": PASSWORD},
        headers=headers,
    )
    return response.json()


async def login(client: AsyncClient, email: str, password: str = PASSWORD):
    headers = await csrf_header(client)
    return await client.post(
        "/auth/login",
        json={"email": email, "password": password},
        headers=headers,
    )


@pytest.mark.asyncio
async def test_successful_registration_persists_argon2id_password(
    client: AsyncClient, db_session: AsyncSession
) -> None:
    response = await client.post(
        "/auth/register",
        json={"email": "Person@Example.com", "password": PASSWORD},
        headers=await csrf_header(client),
    )

    assert response.status_code == 201
    user = await db_session.scalar(select(User).where(User.email == "person@example.com"))
    assert user is not None
    assert user.hashed_password != PASSWORD
    assert user.hashed_password.startswith("$argon2id$")
    assert response.json()["email"] == "person@example.com"


@pytest.mark.asyncio
async def test_duplicate_email_is_rejected_without_second_user(
    client: AsyncClient, db_session: AsyncSession
) -> None:
    await register(client, "same@example.com")
    response = await client.post(
        "/auth/register",
        json={"email": "SAME@example.com", "password": PASSWORD},
        headers=await csrf_header(client),
    )

    assert response.status_code == 409
    assert await db_session.scalar(select(func.count()).select_from(User)) == 1


@pytest.mark.asyncio
async def test_login_stores_only_hash_and_sets_protected_cookie(
    client: AsyncClient, db_session: AsyncSession
) -> None:
    await register(client, "login@example.com")
    response = await login(client, "login@example.com")

    assert response.status_code == 200
    token = client.cookies.get(SESSION_COOKIE)
    assert token
    stored_session = await db_session.scalar(select(Session))
    assert stored_session is not None
    assert stored_session.token_hash == hash_session_token(token)
    assert token not in stored_session.token_hash
    assert token not in response.text
    assert SESSION_COOKIE in response.headers["set-cookie"]
    cookie_header = response.headers["set-cookie"].lower()
    assert "httponly" in cookie_header
    assert "samesite=lax" in cookie_header
    assert "secure" not in cookie_header


@pytest.mark.asyncio
async def test_incorrect_password_returns_generic_failure(client: AsyncClient) -> None:
    await register(client, "wrong-password@example.com")
    response = await login(client, "wrong-password@example.com", "incorrect password")

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"
    assert SESSION_COOKIE not in client.cookies


@pytest.mark.asyncio
async def test_missing_session_cookie_is_rejected(client: AsyncClient) -> None:
    response = await client.get("/endpoints")
    assert response.status_code == 401


@pytest.mark.asyncio
@pytest.mark.parametrize("session_state", ["expired", "revoked"])
async def test_expired_and_revoked_sessions_are_rejected(
    client: AsyncClient, db_session: AsyncSession, session_state: str
) -> None:
    await register(client, f"{session_state}@example.com")
    assert (await login(client, f"{session_state}@example.com")).status_code == 200
    auth_session = await db_session.scalar(select(Session))
    assert auth_session is not None
    if session_state == "expired":
        auth_session.expires_at = datetime.now(timezone.utc) - timedelta(seconds=1)
    else:
        auth_session.revoked_at = datetime.now(timezone.utc)
    await db_session.commit()

    response = await client.get("/endpoints")
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_logout_revokes_database_session_and_clears_cookie(
    client: AsyncClient, db_session: AsyncSession
) -> None:
    await register(client, "logout@example.com")
    assert (await login(client, "logout@example.com")).status_code == 200
    token = client.cookies.get(SESSION_COOKIE)
    assert token

    response = await client.post(
        "/auth/logout", headers={CSRF_HEADER: client.cookies.get(CSRF_COOKIE)}
    )

    assert response.status_code == 204
    assert SESSION_COOKIE not in client.cookies
    auth_session = await db_session.scalar(select(Session))
    assert auth_session is not None
    assert auth_session.revoked_at is not None

    client.cookies.set(SESSION_COOKIE, token)
    assert (await client.get("/endpoints")).status_code == 401


@pytest.mark.asyncio
async def test_authenticated_state_changes_require_csrf(client: AsyncClient) -> None:
    response = await client.post(
        "/auth/register",
        json={"email": "csrf@example.com", "password": PASSWORD},
    )
    assert response.status_code == 403


@pytest.mark.asyncio
async def test_user_cannot_read_another_users_endpoint(
    client: AsyncClient, db_session: AsyncSession
) -> None:
    await register(client, "owner@example.com")
    assert (await login(client, "owner@example.com")).status_code == 200
    create_response = await client.post(
        "/endpoints",
        headers={CSRF_HEADER: client.cookies.get(CSRF_COOKIE)},
        json={
            "name": "Public API",
            "url": "https://api.example.com/status",
            "method": "GET",
            "check_interval": 60,
            "timeout": 5,
            "expected_status_codes": [200],
        },
    )
    assert create_response.status_code == 201
    endpoint_id = create_response.json()["id"]
    endpoint = await db_session.get(Endpoint, UUID(endpoint_id))
    assert endpoint is not None

    await register(client, "another@example.com")
    assert (await login(client, "another@example.com")).status_code == 200
    response = await client.get(f"/endpoints/{endpoint_id}")

    assert response.status_code == 404

