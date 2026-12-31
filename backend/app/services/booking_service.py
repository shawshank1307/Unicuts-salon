from datetime import date
import secrets
import string

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.salon import (
    ActivityLog,
    Appointment,
    ComboOffer,
    Customer,
    SalonSettings,
    Service,
    Stylist,
)
from app.schemas.booking import (
    BookingCreateRequest,
    BookingOut,
    BookingStatusUpdate,
    CustomerBookingRecordOut,
    CustomerOut,
    TimeSlotOut,
)
from app.schemas.common import (
    NO_PREFERENCE_STYLIST_ID,
    SLOT_MAP,
    SLOT_TEMPLATES,
    format_indian_mobile,
)


def appointment_to_out(appointment: Appointment) -> BookingOut:
    """Serialize an Appointment ORM model with its Customer details."""
    item_id = appointment.combo_id if appointment.item_kind == "combo" else appointment.service_id
    return BookingOut(
        id=appointment.id,
        reference_code=appointment.reference_code,
        item_kind=appointment.item_kind,
        item_id=item_id or "",
        item_title=appointment.item_title,
        stylist_id=appointment.stylist_id,
        stylist_name=appointment.stylist_name,
        appointment_date=appointment.appointment_date,
        time_slot_id=appointment.time_slot_id,
        time_label=appointment.time_label,
        estimated_amount=appointment.estimated_amount,
        status=appointment.status,
        customer_name=appointment.customer.full_name,
        customer_mobile=format_indian_mobile(appointment.customer.mobile),
        customer_email=appointment.customer.email,
        notes=appointment.notes,
        created_at=appointment.created_at,
    )


def customer_to_out(customer: Customer) -> CustomerOut:
    """Serialize a Customer ORM model with booking history."""
    history = [
        CustomerBookingRecordOut(
            booking_id=appt.id,
            reference_code=appt.reference_code,
            service=appt.item_title,
            date=appt.appointment_date,
            time=appt.time_label,
            status=appt.status,
        )
        for appt in customer.appointments
    ]
    return CustomerOut(
        id=customer.id,
        full_name=customer.full_name,
        mobile=format_indian_mobile(customer.mobile),
        email=customer.email,
        total_visits=customer.total_visits,
        last_visit_date=customer.last_visit_date,
        notes=customer.notes,
        history=history,
    )


def _generate_reference_code(db: Session) -> str:
    """Generate a unique UC-XXXXXX booking reference code."""
    alphabet = string.digits + "ABCDEFGHJKLMNPQRSTUVWXYZ"
    for _ in range(10):
        suffix = "".join(secrets.choice(alphabet) for _ in range(6))
        code = f"UC-{suffix}"
        existing = db.scalar(
            select(Appointment.id).where(Appointment.reference_code == code)
        )
        if existing is None:
            return code
    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="Could not generate a unique booking reference code.",
    )


def get_available_slots(
    db: Session, target_date: date, stylist_id: str | None = None
) -> list[TimeSlotOut]:
    """Return slot availability for a date based on active stylists and non-cancelled bookings."""
    if target_date < date.today():
        return [
            TimeSlotOut(
                id=slot["id"],
                time=slot["time"],
                period=slot["period"],  # type: ignore[arg-type]
                available=False,
            )
            for slot in SLOT_TEMPLATES
        ]

    active_stylists = list(
        db.scalars(select(Stylist).where(Stylist.active.is_(True))).all()
    )
    active_stylist_ids = {s.id for s in active_stylists}

    appointments = list(
        db.scalars(
            select(Appointment).where(
                Appointment.appointment_date == target_date,
                Appointment.status != "Cancelled",
            )
        ).all()
    )

    slots: list[TimeSlotOut] = []
    for template in SLOT_TEMPLATES:
        slot_id = template["id"]
        slot_bookings = [a for a in appointments if a.time_slot_id == slot_id]

        if stylist_id and stylist_id != NO_PREFERENCE_STYLIST_ID:
            if stylist_id not in active_stylist_ids:
                is_available = False
            else:
                is_available = not any(
                    b.stylist_id == stylist_id for b in slot_bookings
                )
        else:
            # When "no-preference" is chosen, slot is available if capacity remains.
            max_capacity = max(len(active_stylist_ids), 1)
            is_available = len(slot_bookings) < max_capacity

        slots.append(
            TimeSlotOut(
                id=slot_id,
                time=template["time"],
                period=template["period"],  # type: ignore[arg-type]
                available=is_available,
            )
        )
    return slots


def _resolve_stylist(db: Session, stylist_id: str) -> tuple[str | None, str]:
    if not stylist_id or stylist_id == NO_PREFERENCE_STYLIST_ID:
        return None, "No Preference (Any Available Stylist)"
    stylist = db.get(Stylist, stylist_id)
    if not stylist or not stylist.active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Selected stylist was not found or is currently inactive.",
        )
    return stylist.id, stylist.name


def _ensure_slot_available(
    db: Session,
    target_date: date,
    time_slot_id: str,
    stylist_id: str | None,
    exclude_appointment_id: str | None = None,
) -> None:
    query = select(Appointment).where(
        Appointment.appointment_date == target_date,
        Appointment.time_slot_id == time_slot_id,
        Appointment.status != "Cancelled",
    )
    if exclude_appointment_id:
        query = query.where(Appointment.id != exclude_appointment_id)

    slot_bookings = list(db.scalars(query).all())
    if stylist_id is not None:
        if any(b.stylist_id == stylist_id for b in slot_bookings):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Selected stylist is already booked for this date and time slot.",
            )
    else:
        active_count = len(
            list(db.scalars(select(Stylist.id).where(Stylist.active.is_(True))).all())
        )
        if len(slot_bookings) >= max(active_count, 1):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="All stylists are booked for this date and time slot.",
            )


def create_booking(db: Session, payload: BookingCreateRequest) -> BookingOut:
    """Validate and persist a new customer appointment."""
    settings_row = db.get(SalonSettings, 1)
    if settings_row and not settings_row.online_booking_enabled:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Online booking is currently paused. Please call the salon directly.",
        )

    if payload.date < date.today():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Appointment date cannot be in the past.",
        )

    service_id: str | None = None
    combo_id: str | None = None
    if payload.item_kind == "service":
        service = db.get(Service, payload.item_id)
        if not service or not service.available:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Selected service was not found or is currently unavailable.",
            )
        service_id = service.id
        item_title = service.title
        estimated_amount = service.price_amount
    else:
        combo = db.get(ComboOffer, payload.item_id)
        if not combo or not combo.available:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Selected combo offer was not found or is currently unavailable.",
            )
        combo_id = combo.id
        item_title = f"{combo.title} — {combo.price_label}"
        estimated_amount = combo.price_amount

    resolved_stylist_id, stylist_name = _resolve_stylist(db, payload.stylist_id)
    _ensure_slot_available(
        db, payload.date, payload.time_slot_id, resolved_stylist_id
    )

    customer = db.scalar(select(Customer).where(Customer.mobile == payload.mobile))
    if customer is None:
        customer = Customer(
            full_name=payload.full_name,
            mobile=payload.mobile,
            email=payload.email,
            notes="",
            total_visits=0,
        )
        db.add(customer)
        db.flush()
    else:
        customer.full_name = payload.full_name
        if payload.email:
            customer.email = payload.email

    slot_info = SLOT_MAP[payload.time_slot_id]
    reference_code = _generate_reference_code(db)
    appointment = Appointment(
        reference_code=reference_code,
        customer_id=customer.id,
        item_kind=payload.item_kind,
        service_id=service_id,
        combo_id=combo_id,
        item_title=item_title,
        stylist_id=resolved_stylist_id,
        stylist_name=stylist_name,
        appointment_date=payload.date,
        time_slot_id=payload.time_slot_id,
        time_label=slot_info["time"],
        estimated_amount=estimated_amount,
        status="Pending",
        notes=payload.notes.strip() if payload.notes else None,
    )
    db.add(appointment)
    db.add(
        ActivityLog(
            message=f"New booking {reference_code} received for {item_title}.",
            kind="booking",
        )
    )
    db.commit()

    created = db.scalar(
        select(Appointment)
        .options(selectinload(Appointment.customer))
        .where(Appointment.id == appointment.id)
    )
    assert created is not None
    return appointment_to_out(created)


def update_appointment(
    db: Session, appointment_id: str, payload: BookingStatusUpdate
) -> BookingOut:
    """Update appointment status, stylist, date/slot, or notes from admin."""
    appointment = db.scalar(
        select(Appointment)
        .options(selectinload(Appointment.customer))
        .where(Appointment.id == appointment_id)
    )
    if appointment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Appointment not found.",
        )

    previous_status = appointment.status
    new_date = payload.date or appointment.appointment_date
    new_slot_id = payload.time_slot_id or appointment.time_slot_id
    new_stylist_id = appointment.stylist_id
    new_stylist_name = appointment.stylist_name

    if payload.stylist_id is not None:
        new_stylist_id, new_stylist_name = _resolve_stylist(db, payload.stylist_id)

    new_status = payload.status or appointment.status
    if new_status != "Cancelled" and (
        payload.date is not None
        or payload.time_slot_id is not None
        or payload.stylist_id is not None
    ):
        _ensure_slot_available(
            db,
            new_date,
            new_slot_id,
            new_stylist_id,
            exclude_appointment_id=appointment.id,
        )

    appointment.appointment_date = new_date
    appointment.time_slot_id = new_slot_id
    appointment.time_label = SLOT_MAP[new_slot_id]["time"]
    appointment.stylist_id = new_stylist_id
    appointment.stylist_name = new_stylist_name
    appointment.status = new_status
    if payload.notes is not None:
        appointment.notes = payload.notes.strip() or None

    if previous_status != "Completed" and new_status == "Completed":
        appointment.customer.total_visits += 1
        if (
            appointment.customer.last_visit_date is None
            or appointment.appointment_date > appointment.customer.last_visit_date
        ):
            appointment.customer.last_visit_date = appointment.appointment_date

    if payload.status and payload.status != previous_status:
        db.add(
            ActivityLog(
                message=f"Booking {appointment.reference_code} marked {new_status}.",
                kind="booking",
            )
        )

    db.commit()
    db.refresh(appointment)
    return appointment_to_out(appointment)
