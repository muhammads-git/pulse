from datetime import datetime
from enum import Enum
from uuid import UUID

from pydantic import AnyHttpUrl, BaseModel, ConfigDict, Field, field_validator, model_validator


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
    headers: dict[str, str] | None = None
    query_params: dict[str, str] | None = None

    @field_validator("expected_status_codes")
    @classmethod
    def status_codes_are_http_codes(cls, values: list[int]) -> list[int]:
        if any(code < 100 or code > 599 for code in values):
            raise ValueError("Expected status codes must be between 100 and 599")
        return sorted(set(values))


class EndpointUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    url: AnyHttpUrl | None = None
    method: HttpMethod | None = None
    check_interval: int | None = Field(default=None, ge=60)
    timeout: float | None = Field(default=None, gt=0, le=300)
    expected_status_codes: list[int] | None = Field(default=None, min_length=1)
    headers: dict[str, str] | None = None
    query_params: dict[str, str] | None = None

    @field_validator("expected_status_codes")
    @classmethod
    def status_codes_are_http_codes(cls, values: list[int] | None) -> list[int] | None:
        if values is None:
            return values
        if any(code < 100 or code > 599 for code in values):
            raise ValueError("Expected status codes must be between 100 and 599")
        return sorted(set(values))

    @model_validator(mode="after")
    def required_values_cannot_be_null(self) -> "EndpointUpdate":
        nullable_fields = {"headers", "query_params"}
        invalid_fields = [
            field
            for field in self.model_fields_set - nullable_fields
            if getattr(self, field) is None
        ]
        if invalid_fields:
            raise ValueError(f"These fields cannot be null: {', '.join(sorted(invalid_fields))}")
        return self


class EndpointRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    url: AnyHttpUrl
    method: HttpMethod
    check_interval: int
    timeout: float
    expected_status_codes: list[int]
    headers: dict[str, str] | None
    query_params: dict[str, str] | None
    is_active: bool
    created_at: datetime
    updated_at: datetime