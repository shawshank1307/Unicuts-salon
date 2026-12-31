from datetime import date, datetime, timezone
from uuid import uuid4

from sqlalchemy import (
    JSON,
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


def utc_now() -> datetime:
    """Return timezone-aware UTC timestamp."""
    return datetime.now(timezone.utc)


def new_uuid() -> str:
    """Generate a compact UUID4 string identifier."""
    return str(uuid4())


class AdminUser(Base):
    """Salon administrator or manager account for /admin access."""

    __tablename__ = "admin_users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(32), default="admin", nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )


class Service(Base):
    """Individual salon service offering."""

    __tablename__ = "services"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    title: Mapped[str] = mapped_column(String(120), nullable=False)
    category: Mapped[str] = mapped_column(String(60), index=True, nullable=False)
    price_label: Mapped[str] = mapped_column(String(60), default="Contact for pricing", nullable=False)
    price_amount: Mapped[int | None] = mapped_column(Integer, nullable=True)
    duration_minutes: Mapped[int] = mapped_column(Integer, default=45, nullable=False)
    duration_label: Mapped[str] = mapped_column(String(60), default="30–60 min", nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    image: Mapped[str] = mapped_column(String(255), nullable=False)
    image_alt: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    badge: Mapped[str | None] = mapped_column(String(60), nullable=True)
    object_position: Mapped[str | None] = mapped_column(String(80), nullable=True)
    available: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )


class ComboOffer(Base):
    """Bundled grooming or beauty combo package."""

    __tablename__ = "combo_offers"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    title: Mapped[str] = mapped_column(String(120), nullable=False)
    audience: Mapped[str] = mapped_column(String(120), nullable=False)
    price_label: Mapped[str] = mapped_column(String(60), nullable=False)
    price_amount: Mapped[int | None] = mapped_column(Integer, nullable=True)
    duration_minutes: Mapped[int] = mapped_column(Integer, default=75, nullable=False)
    duration_label: Mapped[str] = mapped_column(String(60), default="60–90 min", nullable=False)
    badge: Mapped[str | None] = mapped_column(String(60), nullable=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    includes: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    image: Mapped[str] = mapped_column(String(255), default="/images/hero-salon.jpg", nullable=False)
    available: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )


class Stylist(Base):
    """Salon stylist or specialist profile."""

    __tablename__ = "stylists"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    role: Mapped[str] = mapped_column(String(120), nullable=False)
    specialization: Mapped[str] = mapped_column(String(200), nullable=False)
    experience: Mapped[str] = mapped_column(String(80), nullable=False)
    working_hours: Mapped[str] = mapped_column(String(120), default="10:00 AM – 8:00 PM", nullable=False)
    availability: Mapped[str] = mapped_column(String(32), default="Available", nullable=False)
    active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    image: Mapped[str] = mapped_column(String(255), nullable=False)
    image_alt: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )

    appointments: Mapped[list["Appointment"]] = relationship(back_populates="stylist")


class Customer(Base):
    """Salon customer record keyed by normalized 10-digit Indian mobile number."""

    __tablename__ = "customers"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    mobile: Mapped[str] = mapped_column(String(16), unique=True, index=True, nullable=False)
    email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    notes: Mapped[str] = mapped_column(Text, default="", nullable=False)
    total_visits: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    last_visit_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )

    appointments: Mapped[list["Appointment"]] = relationship(
        back_populates="customer", order_by="Appointment.appointment_date.desc()"
    )


class Appointment(Base):
    """Customer salon appointment booking."""

    __tablename__ = "appointments"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    reference_code: Mapped[str] = mapped_column(String(32), unique=True, index=True, nullable=False)
    customer_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("customers.id", ondelete="RESTRICT"), index=True, nullable=False
    )
    item_kind: Mapped[str] = mapped_column(String(16), nullable=False)  # "service" | "combo"
    service_id: Mapped[str | None] = mapped_column(
        String(64), ForeignKey("services.id", ondelete="SET NULL"), nullable=True
    )
    combo_id: Mapped[str | None] = mapped_column(
        String(64), ForeignKey("combo_offers.id", ondelete="SET NULL"), nullable=True
    )
    item_title: Mapped[str] = mapped_column(String(160), nullable=False)
    stylist_id: Mapped[str | None] = mapped_column(
        String(64), ForeignKey("stylists.id", ondelete="SET NULL"), index=True, nullable=True
    )
    stylist_name: Mapped[str] = mapped_column(String(120), nullable=False)
    appointment_date: Mapped[date] = mapped_column(Date, index=True, nullable=False)
    time_slot_id: Mapped[str] = mapped_column(String(32), nullable=False)
    time_label: Mapped[str] = mapped_column(String(32), nullable=False)
    estimated_amount: Mapped[int | None] = mapped_column(Integer, nullable=True)
    status: Mapped[str] = mapped_column(String(24), default="Pending", index=True, nullable=False)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )

    customer: Mapped["Customer"] = relationship(back_populates="appointments")
    stylist: Mapped["Stylist | None"] = relationship(back_populates="appointments")


class GalleryItem(Base):
    """Salon lookbook / showcase image item."""

    __tablename__ = "gallery_items"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    title: Mapped[str] = mapped_column(String(120), nullable=False)
    category: Mapped[str] = mapped_column(String(60), index=True, nullable=False)
    caption: Mapped[str] = mapped_column(Text, default="", nullable=False)
    image: Mapped[str] = mapped_column(String(255), nullable=False)
    image_alt: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    object_position: Mapped[str | None] = mapped_column(String(80), nullable=True)
    visible: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )


class Review(Base):
    """Customer feedback item with moderation status."""

    __tablename__ = "reviews"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    customer_name: Mapped[str] = mapped_column(String(120), nullable=False)
    service: Mapped[str] = mapped_column(String(120), nullable=False)
    rating: Mapped[int] = mapped_column(Integer, nullable=False)
    comment: Mapped[str] = mapped_column(Text, nullable=False)
    date_label: Mapped[str] = mapped_column(String(60), default="Recent", nullable=False)
    status: Mapped[str] = mapped_column(String(24), default="Pending", index=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )


class SalonSettings(Base):
    """Singleton salon configuration and contact details."""

    __tablename__ = "salon_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    salon_name: Mapped[str] = mapped_column(String(120), nullable=False)
    tagline: Mapped[str] = mapped_column(String(200), nullable=False)
    subtitle: Mapped[str] = mapped_column(String(160), nullable=False)
    address: Mapped[str] = mapped_column(String(255), nullable=False)
    phone_1: Mapped[str] = mapped_column(String(32), nullable=False)
    phone_2: Mapped[str] = mapped_column(String(32), nullable=False)
    opening_hours_note: Mapped[str] = mapped_column(String(255), nullable=False)
    online_booking_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )


class ActivityLog(Base):
    """Audit/activity log entries surfaced in the admin dashboard."""

    __tablename__ = "activity_logs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    message: Mapped[str] = mapped_column(String(300), nullable=False)
    kind: Mapped[str] = mapped_column(String(32), default="booking", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
