from datetime import date
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.security import get_current_admin
from app.db.session import get_db
from app.models.salon import (
    ActivityLog,
    AdminUser,
    Appointment,
    ComboOffer,
    Customer,
    GalleryItem,
    Review,
    SalonSettings,
    Service,
    Stylist,
)
from app.schemas.admin import AdminDashboardOut, AdminRevenueOut
from app.schemas.booking import (
    BookingOut,
    BookingStatusUpdate,
    CustomerOut,
    CustomerUpdate,
)
from app.schemas.catalog import (
    ComboCreate,
    ComboOut,
    ComboUpdate,
    GalleryCreate,
    GalleryItemOut,
    GalleryUpdate,
    ReviewModerationUpdate,
    ReviewOut,
    SalonSettingsOut,
    SalonSettingsUpdate,
    ServiceCreate,
    ServiceOut,
    ServiceUpdate,
    StylistCreate,
    StylistOut,
    StylistUpdate,
)
from app.services.analytics_service import (
    get_dashboard_summary,
    get_revenue_analytics,
)
from app.services.booking_service import (
    appointment_to_out,
    customer_to_out,
    update_appointment,
)

router = APIRouter(dependencies=[Depends(get_current_admin)])


def _log_activity(db: Session, message: str, kind: str) -> None:
    db.add(ActivityLog(message=message, kind=kind))


def _get_or_404(db: Session, model: type, item_id: str | int, label: str):
    obj = db.get(model, item_id)
    if obj is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{label} not found.",
        )
    return obj


# --- Dashboard & Revenue ---


@router.get("/dashboard", response_model=AdminDashboardOut, summary="Admin overview KPIs")
def read_dashboard(db: Annotated[Session, Depends(get_db)]) -> AdminDashboardOut:
    return get_dashboard_summary(db)


@router.get("/revenue", response_model=AdminRevenueOut, summary="Revenue analytics")
def read_revenue(
    db: Annotated[Session, Depends(get_db)],
    period: Literal["daily", "weekly", "monthly"] = Query(default="weekly"),
) -> AdminRevenueOut:
    return get_revenue_analytics(db, period=period)


# --- Appointments ---


@router.get("/appointments", response_model=list[BookingOut], summary="List all appointments")
def list_appointments(
    db: Annotated[Session, Depends(get_db)],
    status_filter: str | None = Query(default=None, alias="status"),
    target_date: date | None = Query(default=None, alias="date"),
    search: str | None = Query(default=None),
) -> list[BookingOut]:
    query = (
        select(Appointment)
        .options(selectinload(Appointment.customer))
        .order_by(Appointment.appointment_date.desc(), Appointment.created_at.desc())
    )
    if status_filter and status_filter != "All":
        query = query.where(Appointment.status == status_filter)
    if target_date is not None:
        query = query.where(Appointment.appointment_date == target_date)

    rows = list(db.scalars(query).all())
    if search:
        q = search.strip().lower()
        rows = [
            r
            for r in rows
            if q in r.reference_code.lower()
            or q in r.customer.full_name.lower()
            or q in r.customer.mobile
            or q in r.item_title.lower()
            or q in r.stylist_name.lower()
        ]
    return [appointment_to_out(r) for r in rows]


@router.patch(
    "/appointments/{appointment_id}",
    response_model=BookingOut,
    summary="Update appointment status, stylist, slot, or notes",
)
def patch_appointment(
    appointment_id: str,
    payload: BookingStatusUpdate,
    db: Annotated[Session, Depends(get_db)],
) -> BookingOut:
    return update_appointment(db, appointment_id, payload)


# --- Customers ---


@router.get("/customers", response_model=list[CustomerOut], summary="List customers")
def list_customers(
    db: Annotated[Session, Depends(get_db)],
    search: str | None = Query(default=None),
) -> list[CustomerOut]:
    rows = list(
        db.scalars(
            select(Customer)
            .options(selectinload(Customer.appointments))
            .order_by(Customer.created_at.desc())
        ).all()
    )
    if search:
        q = search.strip().lower()
        rows = [
            c
            for c in rows
            if q in c.full_name.lower()
            or q in c.mobile
            or (c.email and q in c.email.lower())
        ]
    return [customer_to_out(c) for c in rows]


@router.get("/customers/{customer_id}", response_model=CustomerOut, summary="Customer details")
def read_customer(
    customer_id: str,
    db: Annotated[Session, Depends(get_db)],
) -> CustomerOut:
    customer = db.scalar(
        select(Customer)
        .options(selectinload(Customer.appointments))
        .where(Customer.id == customer_id)
    )
    if customer is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found.")
    return customer_to_out(customer)


@router.patch("/customers/{customer_id}", response_model=CustomerOut, summary="Update customer")
def patch_customer(
    customer_id: str,
    payload: CustomerUpdate,
    db: Annotated[Session, Depends(get_db)],
) -> CustomerOut:
    customer = db.scalar(
        select(Customer)
        .options(selectinload(Customer.appointments))
        .where(Customer.id == customer_id)
    )
    if customer is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(customer, field, value.strip() if isinstance(value, str) else value)

    db.commit()
    db.refresh(customer)
    return customer_to_out(customer)


# --- Staff / Stylists ---


@router.get("/staff", response_model=list[StylistOut], summary="List all staff")
def list_staff(db: Annotated[Session, Depends(get_db)]) -> list[StylistOut]:
    rows = list(db.scalars(select(Stylist).order_by(Stylist.sort_order)).all())
    return [StylistOut.model_validate(r) for r in rows]


@router.post(
    "/staff",
    response_model=StylistOut,
    status_code=status.HTTP_201_CREATED,
    summary="Create stylist",
)
def create_staff(
    payload: StylistCreate,
    db: Annotated[Session, Depends(get_db)],
) -> StylistOut:
    if db.get(Stylist, payload.id) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A stylist with this ID already exists.",
        )
    stylist = Stylist(**payload.model_dump())
    db.add(stylist)
    _log_activity(db, f"Added stylist {stylist.name}.", "staff")
    db.commit()
    db.refresh(stylist)
    return StylistOut.model_validate(stylist)


@router.patch("/staff/{stylist_id}", response_model=StylistOut, summary="Update stylist")
def patch_staff(
    stylist_id: str,
    payload: StylistUpdate,
    db: Annotated[Session, Depends(get_db)],
) -> StylistOut:
    stylist = _get_or_404(db, Stylist, stylist_id, "Stylist")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(stylist, field, value)
    _log_activity(db, f"Updated stylist {stylist.name}.", "staff")
    db.commit()
    db.refresh(stylist)
    return StylistOut.model_validate(stylist)


@router.delete("/staff/{stylist_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete stylist")
def delete_staff(stylist_id: str, db: Annotated[Session, Depends(get_db)]) -> None:
    stylist = _get_or_404(db, Stylist, stylist_id, "Stylist")
    db.delete(stylist)
    _log_activity(db, f"Removed stylist {stylist.name}.", "staff")
    db.commit()


# --- Services ---


@router.get("/services", response_model=list[ServiceOut], summary="List all services")
def list_admin_services(db: Annotated[Session, Depends(get_db)]) -> list[ServiceOut]:
    rows = list(db.scalars(select(Service).order_by(Service.sort_order)).all())
    return [ServiceOut.model_validate(r) for r in rows]


@router.post(
    "/services",
    response_model=ServiceOut,
    status_code=status.HTTP_201_CREATED,
    summary="Create service",
)
def create_service(
    payload: ServiceCreate,
    db: Annotated[Session, Depends(get_db)],
) -> ServiceOut:
    if db.get(Service, payload.id) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A service with this ID already exists.",
        )
    service = Service(**payload.model_dump())
    db.add(service)
    _log_activity(db, f"Created service {service.title}.", "catalog")
    db.commit()
    db.refresh(service)
    return ServiceOut.model_validate(service)


@router.patch("/services/{service_id}", response_model=ServiceOut, summary="Update service")
def patch_service(
    service_id: str,
    payload: ServiceUpdate,
    db: Annotated[Session, Depends(get_db)],
) -> ServiceOut:
    service = _get_or_404(db, Service, service_id, "Service")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(service, field, value)
    _log_activity(db, f"Updated service {service.title}.", "catalog")
    db.commit()
    db.refresh(service)
    return ServiceOut.model_validate(service)


@router.delete("/services/{service_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete service")
def delete_service(service_id: str, db: Annotated[Session, Depends(get_db)]) -> None:
    service = _get_or_404(db, Service, service_id, "Service")
    db.delete(service)
    _log_activity(db, f"Deleted service {service.title}.", "catalog")
    db.commit()


# --- Combos ---


@router.get("/combos", response_model=list[ComboOut], summary="List all combos")
def list_admin_combos(db: Annotated[Session, Depends(get_db)]) -> list[ComboOut]:
    rows = list(db.scalars(select(ComboOffer).order_by(ComboOffer.sort_order)).all())
    return [ComboOut.model_validate(r) for r in rows]


@router.post(
    "/combos",
    response_model=ComboOut,
    status_code=status.HTTP_201_CREATED,
    summary="Create combo offer",
)
def create_combo(
    payload: ComboCreate,
    db: Annotated[Session, Depends(get_db)],
) -> ComboOut:
    if db.get(ComboOffer, payload.id) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A combo with this ID already exists.",
        )
    combo = ComboOffer(**payload.model_dump())
    db.add(combo)
    _log_activity(db, f"Created combo {combo.title}.", "catalog")
    db.commit()
    db.refresh(combo)
    return ComboOut.model_validate(combo)


@router.patch("/combos/{combo_id}", response_model=ComboOut, summary="Update combo offer")
def patch_combo(
    combo_id: str,
    payload: ComboUpdate,
    db: Annotated[Session, Depends(get_db)],
) -> ComboOut:
    combo = _get_or_404(db, ComboOffer, combo_id, "Combo offer")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(combo, field, value)
    _log_activity(db, f"Updated combo {combo.title}.", "catalog")
    db.commit()
    db.refresh(combo)
    return ComboOut.model_validate(combo)


@router.delete("/combos/{combo_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete combo offer")
def delete_combo(combo_id: str, db: Annotated[Session, Depends(get_db)]) -> None:
    combo = _get_or_404(db, ComboOffer, combo_id, "Combo offer")
    db.delete(combo)
    _log_activity(db, f"Deleted combo {combo.title}.", "catalog")
    db.commit()


# --- Gallery ---


@router.get("/gallery", response_model=list[GalleryItemOut], summary="List all gallery items")
def list_admin_gallery(db: Annotated[Session, Depends(get_db)]) -> list[GalleryItemOut]:
    rows = list(db.scalars(select(GalleryItem).order_by(GalleryItem.sort_order)).all())
    return [GalleryItemOut.model_validate(r) for r in rows]


@router.post(
    "/gallery",
    response_model=GalleryItemOut,
    status_code=status.HTTP_201_CREATED,
    summary="Create gallery item",
)
def create_gallery_item(
    payload: GalleryCreate,
    db: Annotated[Session, Depends(get_db)],
) -> GalleryItemOut:
    if db.get(GalleryItem, payload.id) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A gallery item with this ID already exists.",
        )
    item = GalleryItem(**payload.model_dump())
    db.add(item)
    _log_activity(db, f"Added gallery item {item.title}.", "catalog")
    db.commit()
    db.refresh(item)
    return GalleryItemOut.model_validate(item)


@router.patch("/gallery/{item_id}", response_model=GalleryItemOut, summary="Update gallery item")
def patch_gallery_item(
    item_id: str,
    payload: GalleryUpdate,
    db: Annotated[Session, Depends(get_db)],
) -> GalleryItemOut:
    item = _get_or_404(db, GalleryItem, item_id, "Gallery item")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, field, value)
    db.commit()
    db.refresh(item)
    return GalleryItemOut.model_validate(item)


@router.delete("/gallery/{item_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete gallery item")
def delete_gallery_item(item_id: str, db: Annotated[Session, Depends(get_db)]) -> None:
    item = _get_or_404(db, GalleryItem, item_id, "Gallery item")
    db.delete(item)
    db.commit()


# --- Reviews Moderation ---


@router.get("/reviews", response_model=list[ReviewOut], summary="List all reviews")
def list_admin_reviews(
    db: Annotated[Session, Depends(get_db)],
    status_filter: str | None = Query(default=None, alias="status"),
) -> list[ReviewOut]:
    query = select(Review).order_by(Review.created_at.desc())
    if status_filter and status_filter != "All":
        query = query.where(Review.status == status_filter)
    rows = list(db.scalars(query).all())
    return [ReviewOut.model_validate(r) for r in rows]


@router.patch("/reviews/{review_id}", response_model=ReviewOut, summary="Moderate a review")
def moderate_review(
    review_id: str,
    payload: ReviewModerationUpdate,
    db: Annotated[Session, Depends(get_db)],
) -> ReviewOut:
    review = _get_or_404(db, Review, review_id, "Review")
    review.status = payload.status
    _log_activity(db, f"Review {review.id} marked {payload.status}.", "review")
    db.commit()
    db.refresh(review)
    return ReviewOut.model_validate(review)


@router.delete("/reviews/{review_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete review")
def delete_review(review_id: str, db: Annotated[Session, Depends(get_db)]) -> None:
    review = _get_or_404(db, Review, review_id, "Review")
    db.delete(review)
    db.commit()


# --- Salon Settings ---


@router.get("/settings", response_model=SalonSettingsOut, summary="Get salon settings")
def read_settings(db: Annotated[Session, Depends(get_db)]) -> SalonSettingsOut:
    row = _get_or_404(db, SalonSettings, 1, "Salon settings")
    return SalonSettingsOut.model_validate(row)


@router.put("/settings", response_model=SalonSettingsOut, summary="Update salon settings")
def update_settings(
    payload: SalonSettingsUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_admin: Annotated[AdminUser, Depends(get_current_admin)],
) -> SalonSettingsOut:
    row = _get_or_404(db, SalonSettings, 1, "Salon settings")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(row, field, value)
    _log_activity(db, f"Salon settings updated by {current_admin.email}.", "settings")
    db.commit()
    db.refresh(row)
    return SalonSettingsOut.model_validate(row)
