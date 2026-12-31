from pydantic import BaseModel, Field

from app.schemas.common import ReviewStatus, StylistAvailability


class ServiceOut(BaseModel):
    id: str
    title: str
    category: str
    price_label: str
    price_amount: int | None
    duration_minutes: int
    duration_label: str
    description: str
    image: str
    image_alt: str
    badge: str | None
    object_position: str | None
    available: bool
    sort_order: int

    model_config = {"from_attributes": True}


class ServiceCreate(BaseModel):
    id: str = Field(..., min_length=2, max_length=64, pattern=r"^[a-z0-9-]+$")
    title: str = Field(..., min_length=2, max_length=120)
    category: str = Field(..., min_length=2, max_length=60)
    price_label: str = Field(default="Contact for pricing", max_length=60)
    price_amount: int | None = Field(default=None, ge=0)
    duration_minutes: int = Field(default=45, ge=5, le=480)
    duration_label: str = Field(default="30–60 min", max_length=60)
    description: str = Field(..., min_length=5, max_length=1000)
    image: str = Field(default="/images/service-haircut.jpg", max_length=255)
    image_alt: str = Field(default="", max_length=255)
    badge: str | None = Field(default=None, max_length=60)
    object_position: str | None = Field(default=None, max_length=80)
    available: bool = True
    sort_order: int = 0


class ServiceUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=120)
    category: str | None = Field(default=None, min_length=2, max_length=60)
    price_label: str | None = Field(default=None, max_length=60)
    price_amount: int | None = Field(default=None, ge=0)
    duration_minutes: int | None = Field(default=None, ge=5, le=480)
    duration_label: str | None = Field(default=None, max_length=60)
    description: str | None = Field(default=None, min_length=5, max_length=1000)
    image: str | None = Field(default=None, max_length=255)
    image_alt: str | None = Field(default=None, max_length=255)
    badge: str | None = Field(default=None, max_length=60)
    object_position: str | None = Field(default=None, max_length=80)
    available: bool | None = None
    sort_order: int | None = None


class ComboOut(BaseModel):
    id: str
    title: str
    audience: str
    price_label: str
    price_amount: int | None
    duration_minutes: int
    duration_label: str
    badge: str | None
    description: str
    includes: list[str]
    image: str
    available: bool
    sort_order: int

    model_config = {"from_attributes": True}


class ComboCreate(BaseModel):
    id: str = Field(..., min_length=2, max_length=64, pattern=r"^[a-z0-9-]+$")
    title: str = Field(..., min_length=2, max_length=120)
    audience: str = Field(..., min_length=2, max_length=120)
    price_label: str = Field(..., min_length=1, max_length=60)
    price_amount: int | None = Field(default=None, ge=0)
    duration_minutes: int = Field(default=75, ge=10, le=480)
    duration_label: str = Field(default="60–90 min", max_length=60)
    badge: str | None = Field(default=None, max_length=60)
    description: str = Field(..., min_length=5, max_length=1000)
    includes: list[str] = Field(default_factory=list)
    image: str = Field(default="/images/hero-salon.jpg", max_length=255)
    available: bool = True
    sort_order: int = 0


class ComboUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=120)
    audience: str | None = Field(default=None, min_length=2, max_length=120)
    price_label: str | None = Field(default=None, max_length=60)
    price_amount: int | None = Field(default=None, ge=0)
    duration_minutes: int | None = Field(default=None, ge=10, le=480)
    duration_label: str | None = Field(default=None, max_length=60)
    badge: str | None = Field(default=None, max_length=60)
    description: str | None = Field(default=None, min_length=5, max_length=1000)
    includes: list[str] | None = None
    image: str | None = Field(default=None, max_length=255)
    available: bool | None = None
    sort_order: int | None = None


class StylistOut(BaseModel):
    id: str
    name: str
    role: str
    specialization: str
    experience: str
    working_hours: str
    availability: str
    active: bool
    is_demo: bool
    image: str
    image_alt: str
    sort_order: int

    model_config = {"from_attributes": True}


class StylistCreate(BaseModel):
    id: str = Field(..., min_length=2, max_length=64, pattern=r"^[a-z0-9-]+$")
    name: str = Field(..., min_length=2, max_length=120)
    role: str = Field(..., min_length=2, max_length=120)
    specialization: str = Field(..., min_length=2, max_length=200)
    experience: str = Field(..., min_length=2, max_length=80)
    working_hours: str = Field(default="10:00 AM – 8:00 PM", max_length=120)
    availability: StylistAvailability = "Available"
    active: bool = True
    is_demo: bool = False
    image: str = Field(default="/images/team-aarav.jpg", max_length=255)
    image_alt: str = Field(default="", max_length=255)
    sort_order: int = 0


class StylistUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    role: str | None = Field(default=None, min_length=2, max_length=120)
    specialization: str | None = Field(default=None, min_length=2, max_length=200)
    experience: str | None = Field(default=None, min_length=2, max_length=80)
    working_hours: str | None = Field(default=None, max_length=120)
    availability: StylistAvailability | None = None
    active: bool | None = None
    is_demo: bool | None = None
    image: str | None = Field(default=None, max_length=255)
    image_alt: str | None = Field(default=None, max_length=255)
    sort_order: int | None = None


class GalleryItemOut(BaseModel):
    id: str
    title: str
    category: str
    caption: str
    image: str
    image_alt: str
    object_position: str | None
    visible: bool
    sort_order: int

    model_config = {"from_attributes": True}


class GalleryCreate(BaseModel):
    id: str = Field(..., min_length=2, max_length=64, pattern=r"^[a-z0-9-]+$")
    title: str = Field(..., min_length=2, max_length=120)
    category: str = Field(..., min_length=2, max_length=60)
    caption: str = Field(default="", max_length=500)
    image: str = Field(..., min_length=2, max_length=255)
    image_alt: str = Field(default="", max_length=255)
    object_position: str | None = Field(default=None, max_length=80)
    visible: bool = True
    sort_order: int = 0


class GalleryUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=120)
    category: str | None = Field(default=None, min_length=2, max_length=60)
    caption: str | None = Field(default=None, max_length=500)
    image: str | None = Field(default=None, max_length=255)
    image_alt: str | None = Field(default=None, max_length=255)
    object_position: str | None = Field(default=None, max_length=80)
    visible: bool | None = None
    sort_order: int | None = None


class ReviewOut(BaseModel):
    id: str
    customer_name: str
    service: str
    rating: int
    comment: str
    date_label: str
    status: str

    model_config = {"from_attributes": True}


class ReviewCreate(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=120)
    service: str = Field(..., min_length=2, max_length=120)
    rating: int = Field(..., ge=1, le=5)
    comment: str = Field(..., min_length=5, max_length=1000)


class ReviewModerationUpdate(BaseModel):
    status: ReviewStatus


class SalonSettingsOut(BaseModel):
    salon_name: str
    tagline: str
    subtitle: str
    address: str
    phone_1: str
    phone_2: str
    opening_hours_note: str
    online_booking_enabled: bool

    model_config = {"from_attributes": True}


class SalonSettingsUpdate(BaseModel):
    salon_name: str | None = Field(default=None, min_length=2, max_length=120)
    tagline: str | None = Field(default=None, min_length=2, max_length=200)
    subtitle: str | None = Field(default=None, min_length=2, max_length=160)
    address: str | None = Field(default=None, min_length=2, max_length=255)
    phone_1: str | None = Field(default=None, min_length=5, max_length=32)
    phone_2: str | None = Field(default=None, min_length=5, max_length=32)
    opening_hours_note: str | None = Field(default=None, min_length=2, max_length=255)
    online_booking_enabled: bool | None = None


class PublicCatalogOut(BaseModel):
    settings: SalonSettingsOut
    services: list[ServiceOut]
    combos: list[ComboOut]
    stylists: list[StylistOut]
    gallery: list[GalleryItemOut]
    reviews: list[ReviewOut]
