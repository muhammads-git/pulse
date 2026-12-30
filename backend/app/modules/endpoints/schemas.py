from datetime import datetime
from enum import Enum
from uuid import UUID

from pydantic import AnyHttpUrl, BaseModel, ConfigDict, Field, field_validator


class HttpMethod(str, Enum):
    GET = "GET"
    HEAD = "HEAD"
    OPTIONS = "OPTIONS"
    POST = "POST"
    PUT = "PUT"
    PATCH = "PATCH"
    DELETE = "DELETE"


class EndpointCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    url: AnyHttpUrl
    method: HttpMethod
    check_interval: int = Field(ge=60)
    timeout: float = Field(gt=0, le=300)
    expected_status_codes: list[int] = Field(min_length=1)

    @field_validator("expected_status_codes")
    @classmethod
    def status_codes_are_http_codes(cls, values: list[int]) -> list[int]:
        if any(code < 100 or code > 599 for code in values):
            raise ValueError("Expected status codes must be between 100 and 599")
        return sorted(set(values))


class EndpointRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    url: AnyHttpUrl
    method: HttpMethod
    check_interval: int
    timeout: float
    expected_status_codes: list[int]
    is_active: bool
    created_at: datetime
    updated_at: datetime