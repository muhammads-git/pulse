from httpx import AsyncClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.auth.routes import CSRF_HEADER
from app.modules.endpoints.models import Endpoint


PASSWORD = "EndpointConfigTest123!"


async def csrf_header(client: AsyncClient) -> dict[str, str]:
    response = await client.get("/auth/csrf")
    assert response.status_code == 200
    return {CSRF_HEADER: response.json()["csrf_token"]}


async def authenticated_client(client: AsyncClient, email: str) -> dict[str, str]:
    csrf = await csrf_header(client)
    registration = await client.post(
        "/auth/register",
        headers=csrf,
        json={"email": email, "password": PASSWORD},
    )
    assert registration.status_code == 201

    csrf = await csrf_header(client)
    login = await client.post(
        "/auth/login",
        headers=csrf,
        json={"email": email, "password": PASSWORD},
    )
    assert login.status_code == 200
    return await csrf_header(client)


def endpoint_payload(**overrides: object) -> dict:
    payload = {
        "name": "Payments API",
        "url": "https://api.example.com/payments",
        "method": "GET",
        "check_interval": 60,
        "timeout": 5,
        "expected_status_codes": [200],
    }
    payload.update(overrides)
    return payload


async def create_endpoint(client: AsyncClient, csrf: dict[str, str], **overrides: object):
    return await client.post(
        "/endpoints",
        headers=csrf,
        json=endpoint_payload(**overrides),
    )


async def test_create_without_request_parameters_persists_nulls(
    client: AsyncClient, db_session: AsyncSession
) -> None:
    csrf = await authenticated_client(client, "empty-params@example.com")

    response = await create_endpoint(client, csrf)

    assert response.status_code == 201
    assert response.json()["headers"] is None
    assert response.json()["query_params"] is None
    endpoint = await db_session.scalar(select(Endpoint))
    assert endpoint is not None
    assert endpoint.headers is None
    assert endpoint.query_params is None


async def test_create_with_multiple_custom_headers_and_query_params(
    client: AsyncClient, db_session: AsyncSession
) -> None:
    csrf = await authenticated_client(client, "custom-params@example.com")
    headers = {"X-Custom-Trace": "trace-42", "X-Client-Mode": "internal"}
    query_params = {"region": "eu-west", "include": "summary"}

    response = await create_endpoint(
        client,
        csrf,
        headers=headers,
        query_params=query_params,
    )

    assert response.status_code == 201
    assert response.json()["headers"] == headers
    assert response.json()["query_params"] == query_params
    endpoint = await db_session.scalar(select(Endpoint))
    assert endpoint is not None
    assert endpoint.headers == headers
    assert endpoint.query_params == query_params


async def test_patch_updates_and_clears_request_parameters(
    client: AsyncClient, db_session: AsyncSession
) -> None:
    csrf = await authenticated_client(client, "update-params@example.com")
    original_headers = {"X-Original": "private-value"}
    original_query = {"page": "1"}
    created = await create_endpoint(
        client,
        csrf,
        headers=original_headers,
        query_params=original_query,
    )
    assert created.status_code == 201
    endpoint_id = created.json()["id"]

    updated_headers = {"X-New-One": "custom", "X-New-Two": "second"}
    updated_query = {"cursor": "abc", "view": "full"}
    updated = await client.patch(
        f"/endpoints/{endpoint_id}",
        headers=csrf,
        json={"headers": updated_headers, "query_params": updated_query},
    )

    assert updated.status_code == 200
    assert updated.json()["headers"] == updated_headers
    assert updated.json()["query_params"] == updated_query
    endpoint = await db_session.scalar(select(Endpoint))
    assert endpoint is not None
    assert endpoint.headers == updated_headers
    assert endpoint.query_params == updated_query
    assert endpoint.name == "Payments API"

    cleared = await client.patch(
        f"/endpoints/{endpoint_id}",
        headers=csrf,
        json={"headers": None, "query_params": None},
    )
    assert cleared.status_code == 200
    assert cleared.json()["headers"] is None
    assert cleared.json()["query_params"] is None


async def test_patch_omitted_fields_remain_unchanged(
    client: AsyncClient, db_session: AsyncSession
) -> None:
    csrf = await authenticated_client(client, "partial-update@example.com")
    saved_headers = {"X-Original": "keep-this"}
    created = await create_endpoint(client, csrf, headers=saved_headers)
    endpoint_id = created.json()["id"]

    response = await client.patch(
        f"/endpoints/{endpoint_id}",
        headers=csrf,
        json={"name": "Renamed API"},
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Renamed API"
    assert response.json()["headers"] == saved_headers
    endpoint = await db_session.scalar(select(Endpoint))
    assert endpoint is not None
    assert endpoint.headers == saved_headers


async def test_patch_does_not_allow_null_for_required_endpoint_fields(
    client: AsyncClient,
) -> None:
    csrf = await authenticated_client(client, "reject-null@example.com")
    created = await create_endpoint(client, csrf)
    endpoint_id = created.json()["id"]

    response = await client.patch(
        f"/endpoints/{endpoint_id}",
        headers=csrf,
        json={"name": None},
    )
    assert response.status_code == 422


async def test_patch_requires_csrf_header(
    client: AsyncClient,
) -> None:
    csrf = await authenticated_client(client, "csrf-patch@example.com")
    created = await create_endpoint(client, csrf)
    endpoint_id = created.json()["id"]

    response = await client.patch(f"/endpoints/{endpoint_id}", json={"headers": None})
    assert response.status_code == 403


async def test_user_cannot_update_another_users_endpoint(
    client: AsyncClient,
) -> None:
    owner_csrf = await authenticated_client(client, "endpoint-owner@example.com")
    created = await create_endpoint(client, owner_csrf, headers={"X-Owner": "private"})
    endpoint_id = created.json()["id"]

    other_user_csrf = await authenticated_client(client, "endpoint-other@example.com")
    response = await client.patch(
        f"/endpoints/{endpoint_id}",
        headers=other_user_csrf,
        json={"headers": {"X-Owner": "changed"}},
    )

    assert response.status_code == 404
