import re
from typing import Literal

AppointmentStatus = Literal["Pending", "Confirmed", "Completed", "Cancelled"]
ReviewStatus = Literal["Pending", "Approved", "Hidden"]
StylistAvailability = Literal["Available", "Busy", "On Leave"]
BookingItemKind = Literal["service", "combo"]
SlotPeriod = Literal["Morning", "Afternoon", "Evening"]
ActivityKind = Literal["booking", "staff", "catalog", "review", "settings"]

NO_PREFERENCE_STYLIST_ID = "no-preference"

SLOT_TEMPLATES: list[dict[str, str]] = [
    {"id": "slot-1000", "time": "10:00 AM", "period": "Morning"},
    {"id": "slot-1045", "time": "10:45 AM", "period": "Morning"},
    {"id": "slot-1130", "time": "11:30 AM", "period": "Morning"},
    {"id": "slot-1230", "time": "12:30 PM", "period": "Afternoon"},
    {"id": "slot-1400", "time": "2:00 PM", "period": "Afternoon"},
    {"id": "slot-1500", "time": "3:00 PM", "period": "Afternoon"},
    {"id": "slot-1600", "time": "4:00 PM", "period": "Afternoon"},
    {"id": "slot-1730", "time": "5:30 PM", "period": "Evening"},
    {"id": "slot-1830", "time": "6:30 PM", "period": "Evening"},
    {"id": "slot-1930", "time": "7:30 PM", "period": "Evening"},
]

SLOT_MAP: dict[str, dict[str, str]] = {slot["id"]: slot for slot in SLOT_TEMPLATES}


def normalize_indian_mobile(raw: str) -> str:
    """Normalize an Indian phone number to its 10-digit core and validate it."""
    digits = re.sub(r"\D", "", raw or "")
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    elif len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    if not re.fullmatch(r"[6-9]\d{9}", digits):
        raise ValueError(
            "Enter a valid 10-digit Indian mobile number (starting with 6–9)."
        )
    return digits


def format_indian_mobile(digits_10: str) -> str:
    """Format a normalized 10-digit Indian mobile number as '+91 XXXXX XXXXX'."""
    if len(digits_10) == 10 and digits_10.isdigit():
        return f"+91 {digits_10[:5]} {digits_10[5:]}"
    return digits_10
