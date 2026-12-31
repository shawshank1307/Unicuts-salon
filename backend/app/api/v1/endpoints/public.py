from datetime import date
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.rate_limit import rate_limit
from app.db.session import get_db
from app.models.salon import (
    ActivityLog,
    Appointment,
    ComboOffer,
    GalleryItem,
    Review,
    SalonSettings,
    Service,
    Stylist,
)
from app.schemas.booking import BookingCreateRequest, BookingOut, TimeSlotOut
from app.schemas.catalog import (
    ComboOut,
    GalleryItemOut,
    PublicCatalogOut,
    ReviewCreate,
    ReviewOut,
    SalonSettingsOut,
    ServiceOut,
    StylistOut,
)
from app.schemas.common import normalize_indian_mobile
from app.services.booking_service import (
    appointment_to_out,
    create_booking,
    get_available_slots,
)

router = APIRouter()


def _get_or_default_settings(db: Session) -> SalonSettingsOut:
    row = db.get(SalonSettings, 1)
    if row is not None:
        return SalonSettingsOut.model_validate(row)
    return SalonSettingsOut(
        salon_name="Unicuts Salon",
        tagline="Look Fresh, Feel Confident",
        subtitle="Hair | Skin | Grooming",
        address="Shop No. 1, The New Door Society",
        phone_1="+91 98966 11331",
        phone_2="+91 86900 21331",
        opening_hours_note="Call us directly for today's opening hours & slot availability.",
        online_booking_enabled=True,
    )


@router.get("/catalog", response_model=PublicCatalogOut, summary="Public salon catalog")
def get_public_catalog(db: Annotated[Session, Depends(get_db)]) -> PublicCatalogOut:
    """Return salon info, active services, combos, stylists, visible gallery, and approved reviews."""
    services = list(
        db.scalars(
            select(Service).where(Service.available.is_(True)).order_by(Service.sort_order)
        ).all()
    )
    combos = list(
        db.scalars(
            select(ComboOffer)
            .where(ComboOffer.available.is_(True))
            .order_by(ComboOffer.sort_order)
        ).all()
    )
    stylists = list(
        db.scalars(
            select(Stylist).where(Stylist.active.is_(True)).order_by(Stylist.sort_order)
        ).all()
    )
    gallery = list(
        db.scalars(
            select(GalleryItem)
            .where(GalleryItem.visible.is_(True))
            .order_by(GalleryItem.sort_order)
        ).all()
    )
    reviews = list(
        db.scalars(
            select(Review)
            .where(Review.status == "Approved")
            .order_by(Review.created_at.desc())
        ).all()
    )

    return PublicCatalogOut(
        settings=_get_or_default_settings(db),
        services=[ServiceOut.model_validate(s) for s in services],
        combos=[ComboOut.model_validate(c) for c in combos],
        stylists=[StylistOut.model_validate(st) for st in stylists],
        gallery=[GalleryItemOut.model_validate(g) for g in gallery],
        reviews=[ReviewOut.model_validate(r) for r in reviews],
    )


@router.get("/services", response_model=list[ServiceOut], summary="List active services")
def list_public_services(
    db: Annotated[Session, Depends(get_db)],
    category: str | None = Query(default=None),
) -> list[ServiceOut]:
    query = select(Service).where(Service.available.is_(True)).order_by(Service.sort_order)
    if category and category != "All":
        query = query.where(Service.category == category)
    rows = list(db.scalars(query).all())
    return [ServiceOut.model_validate(row) for row in rows]


@router.get("/combos", response_model=list[ComboOut], summary="List active combo offers")
def list_public_combos(db: Annotated[Session, Depends(get_db)]) -> list[ComboOut]:
    rows = list(
        db.scalars(
            select(ComboOffer)
            .where(ComboOffer.available.is_(True))
            .order_by(ComboOffer.sort_order)
        ).all()
    )
    return [ComboOut.model_validate(row) for row in rows]


@router.get("/stylists", response_model=list[StylistOut], summary="List active stylists")
def list_public_stylists(db: Annotated[Session, Depends(get_db)]) -> list[StylistOut]:
    rows = list(
        db.scalars(
            select(Stylist).where(Stylist.active.is_(True)).order_by(Stylist.sort_order)
        ).all()
    )
    return [StylistOut.model_validate(row) for row in rows]


@router.get("/gallery", response_model=list[GalleryItemOut], summary="List visible gallery items")
def list_public_gallery(
    db: Annotated[Session, Depends(get_db)],
    category: str | None = Query(default=None),
) -> list[GalleryItemOut]:
    query = (
        select(GalleryItem)
        .where(GalleryItem.visible.is_(True))
        .order_by(GalleryItem.sort_order)
    )
    if category and category != "All":
        query = query.where(GalleryItem.category == category)
    rows = list(db.scalars(query).all())
    return [GalleryItemOut.model_validate(row) for row in rows]


@router.get("/reviews", response_model=list[ReviewOut], summary="List approved reviews")
def list_public_reviews(db: Annotated[Session, Depends(get_db)]) -> list[ReviewOut]:
    rows = list(
        db.scalars(
            select(Review)
            .where(Review.status == "Approved")
            .order_by(Review.created_at.desc())
        ).all()
    )
    return [ReviewOut.model_validate(row) for row in rows]


@router.post(
    "/reviews",
    response_model=ReviewOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(rate_limit(5, 60, "public-review"))],
    summary="Submit a customer review for moderation",
)
def submit_public_review(
    payload: ReviewCreate,
    db: Annotated[Session, Depends(get_db)],
) -> ReviewOut:
    review = Review(
        id=f"rev-{uuid4().hex[:10]}",
        customer_name=payload.customer_name.strip(),
        service=payload.service.strip(),
        rating=payload.rating,
        comment=payload.comment.strip(),
        date_label=date.today().strftime("%d %b %Y"),
        status="Pending",
    )
    db.add(review)
    db.add(
        ActivityLog(
            message=f"New {payload.rating}-star review submitted by {review.customer_name} (Pending).",
            kind="review",
        )
    )
    db.commit()
    db.refresh(review)
    return ReviewOut.model_validate(review)


@router.get(
    "/bookings/slots",
    response_model=list[TimeSlotOut],
    summary="Check slot availability for a date",
)
def list_available_slots(
    db: Annotated[Session, Depends(get_db)],
    target_date: date = Query(..., alias="date"),
    stylist_id: str | None = Query(default=None),
) -> list[TimeSlotOut]:
    return get_available_slots(db, target_date, stylist_id=stylist_id)


@router.post(
    "/bookings",
    response_model=BookingOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(rate_limit(15, 60, "public-booking"))],
    summary="Create a new salon appointment",
)
def create_public_booking(
    payload: BookingCreateRequest,
    db: Annotated[Session, Depends(get_db)],
) -> BookingOut:
    return create_booking(db, payload)


@router.get(
    "/bookings/{reference_code}",
    response_model=BookingOut,
    summary="Lookup booking status by reference code and mobile",
)
def lookup_booking(
    reference_code: str,
    db: Annotated[Session, Depends(get_db)],
    mobile: str = Query(..., min_length=10, max_length=20),
) -> BookingOut:
    try:
        normalized_mobile = normalize_indian_mobile(mobile)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=str(exc),
        ) from exc

    appointment = db.scalar(
        select(Appointment)
        .options(selectinload(Appointment.customer))
        .where(Appointment.reference_code == reference_code.strip().upper())
    )
    if appointment is None or appointment.customer.mobile != normalized_mobile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found for the given reference code and mobile number.",
        )
    return appointment_to_out(appointment)
