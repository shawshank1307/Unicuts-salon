from datetime import date as DateType, datetime
import re

from pydantic import BaseModel, Field, field_validator

from app.schemas.common import (
    AppointmentStatus,
    BookingItemKind,
    SLOT_MAP,
    SlotPeriod,
    normalize_indian_mobile,
)


class TimeSlotOut(BaseModel):
    id: str
    time: str
    period: SlotPeriod
    available: bool


class BookingCreateRequest(BaseModel):
    item_kind: BookingItemKind
    item_id: str = Field(..., min_length=1, max_length=64)
    stylist_id: str = Field(default="no-preference", min_length=1, max_length=64)
    date: DateType
    time_slot_id: str = Field(..., min_length=1, max_length=32)
    full_name: str = Field(..., min_length=2, max_length=120)
    mobile: str = Field(..., min_length=10, max_length=20)
    email: str | None = Field(default=None, max_length=255)
    notes: str | None = Field(default=None, max_length=1000)

    @field_validator("full_name")
    @classmethod
    def clean_full_name(cls, value: str) -> str:
        trimmed = value.strip()
        if len(trimmed) < 2:
            raise ValueError("Name should be at least 2 characters long.")
        return trimmed

    @field_validator("mobile")
    @classmethod
    def validate_mobile(cls, value: str) -> str:
        return normalize_indian_mobile(value)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str | None) -> str | None:
        if value is None:
            return None
        trimmed = value.strip()
        if not trimmed:
            return None
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", trimmed):
            raise ValueError("Please enter a valid email address.")
        return trimmed

    @field_validator("time_slot_id")
    @classmethod
    def validate_slot_id(cls, value: str) -> str:
        if value not in SLOT_MAP:
            raise ValueError("Invalid time slot selected.")
        return value


class BookingOut(BaseModel):
    id: str
    reference_code: str
    item_kind: str
    item_id: str
    item_title: str
    stylist_id: str | None
    stylist_name: str
    appointment_date: DateType
    time_slot_id: str
    time_label: str
    estimated_amount: int | None
    status: str
    customer_name: str
    customer_mobile: str
    customer_email: str | None
    notes: str | None
    created_at: datetime


class BookingStatusUpdate(BaseModel):
    status: AppointmentStatus | None = None
    stylist_id: str | None = None
    date: DateType | None = None
    time_slot_id: str | None = None
    notes: str | None = Field(default=None, max_length=1000)

    @field_validator("time_slot_id")
    @classmethod
    def validate_optional_slot(cls, value: str | None) -> str | None:
        if value is not None and value not in SLOT_MAP:
            raise ValueError("Invalid time slot selected.")
        return value


class CustomerBookingRecordOut(BaseModel):
    booking_id: str
    reference_code: str
    service: str
    date: DateType
    time: str
    status: str


class CustomerOut(BaseModel):
    id: str
    full_name: str
    mobile: str
    email: str | None
    total_visits: int
    last_visit_date: DateType | None
    notes: str
    history: list[CustomerBookingRecordOut] = Field(default_factory=list)


class CustomerUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    email: str | None = Field(default=None, max_length=255)
    notes: str | None = Field(default=None, max_length=1000)
