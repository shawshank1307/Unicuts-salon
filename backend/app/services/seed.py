from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password
from app.db.session import SessionLocal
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


def _seed_services(db: Session) -> None:
    if db.scalar(select(Service.id).limit(1)) is not None:
        return

    services = [
        Service(
            id="haircut-styling",
            title="Haircut & Styling",
            category="Hair",
            price_label="Contact for pricing",
            price_amount=None,
            duration_minutes=45,
            duration_label="30–60 min",
            description="Tailored cuts, neat trims, and polished blow-dry styling crafted for fresh, everyday confidence.",
            image="/images/service-haircut.jpg",
            image_alt="Master stylist performing a precision haircut with brushed gold shears",
            badge="Signature",
            sort_order=1,
        ),
        Service(
            id="beard-grooming",
            title="Beard Grooming",
            category="Grooming",
            price_label="Contact for pricing",
            price_amount=None,
            duration_minutes=30,
            duration_label="30 min",
            description="Precision beard shaping, clean line-ups, and attentive grooming finish in a relaxed setting.",
            image="/images/service-beard.jpg",
            image_alt="Barber shaping and trimming a neatly styled beard in a luxury salon chair",
            object_position="object-[center_25%]",
            sort_order=2,
        ),
        Service(
            id="facials-cleanups",
            title="Facials & Cleanups",
            category="Skin Care",
            price_label="Contact for pricing",
            price_amount=None,
            duration_minutes=60,
            duration_label="45–60 min",
            description="Deep cleansing, gentle exfoliation, and soothing facial rituals that refresh tired, dull skin.",
            image="/images/service-facial.jpg",
            image_alt="Serene luxury facial and cleanup treatment with warm cream linens and candlelight",
            badge="Most Loved",
            sort_order=3,
        ),
        Service(
            id="hair-spa-care",
            title="Hair Spa & Hair Care",
            category="Hair",
            price_label="Contact for pricing",
            price_amount=None,
            duration_minutes=60,
            duration_label="45–60 min",
            description="Nourishing hair spa therapy and conditioning care designed to leave hair soft, smooth, and revitalized.",
            image="/images/service-treatment.jpg",
            image_alt="Luxury amber hair oil bottles, brushed gold comb, and warm towels on dark marble",
            sort_order=4,
        ),
        Service(
            id="threading-waxing",
            title="Threading & Waxing",
            category="Skin Care",
            price_label="Contact for pricing",
            price_amount=None,
            duration_minutes=30,
            duration_label="20–45 min",
            description="Neat eyebrow threading and gentle, hygienic waxing services for clean, smooth skin.",
            image="/images/service-threading.jpg",
            image_alt="Refined eyebrow threading and gentle skincare service inside a warm luxury salon",
            sort_order=5,
        ),
        Service(
            id="manicure-pedicure",
            title="Manicure & Pedicure",
            category="Hands & Feet",
            price_label="Contact for pricing",
            price_amount=None,
            duration_minutes=60,
            duration_label="45–60 min",
            description="Restorative nail care, exfoliation, and relaxing hand and foot pampering for a polished look.",
            image="/images/service-manicure.jpg",
            image_alt="Luxury manicure and pedicure spa care with cream towels and gold accents",
            sort_order=6,
        ),
        Service(
            id="detan-skin-care",
            title="Detan & Skin Care",
            category="Skin Care",
            price_label="Contact for pricing",
            price_amount=None,
            duration_minutes=45,
            duration_label="30–45 min",
            description="Targeted detan packs and rejuvenating skincare rituals to brighten tone and restore natural clarity.",
            image="/images/service-bridal.jpg",
            image_alt="Radiant glowing skin portrait illustrating Unicuts Salon detan and skincare results",
            object_position="object-[center_20%]",
            sort_order=7,
        ),
    ]
    db.add_all(services)


def _seed_combos(db: Session) -> None:
    if db.scalar(select(ComboOffer.id).limit(1)) is not None:
        return

    combos = [
        ComboOffer(
            id="combo-mens",
            title="Men's Combo",
            audience="Complete Grooming Package",
            price_label="₹649",
            price_amount=649,
            duration_minutes=75,
            duration_label="60–90 min",
            badge="Best Value",
            description="An all-in-one refresh covering precision hairstyling, sharp beard care, skin brightening, and restorative hair spa.",
            includes=["Haircut", "Beard", "Detan", "Hair Spa"],
            image="/images/service-beard.jpg",
            sort_order=1,
        ),
        ComboOffer(
            id="combo-womens",
            title="Women's Combo",
            audience="Essential Beauty Package",
            price_label="₹799",
            price_amount=799,
            duration_minutes=90,
            duration_label="75–90 min",
            badge="Popular Choice",
            description="A thoughtfully paired self-care trio for silky nourished hair, clean shaping, and luminous refreshed skin.",
            includes=["Hair Spa", "Threading", "Cleanup"],
            image="/images/service-facial.jpg",
            sort_order=2,
        ),
    ]
    db.add_all(combos)


def _seed_stylists(db: Session) -> None:
    if db.scalar(select(Stylist.id).limit(1)) is not None:
        return

    stylists = [
        Stylist(
            id="demo-aarav",
            name="Aarav Mehta",
            role="Senior Hair Stylist",
            specialization="Haircuts, Beard Grooming & Styling",
            experience="8+ Years Experience",
            working_hours="10:00 AM – 8:00 PM",
            availability="Available",
            active=True,
            is_demo=True,
            image="/images/team-aarav.jpg",
            image_alt="Demonstration portrait for Aarav Mehta, senior hair stylist",
            sort_order=1,
        ),
        Stylist(
            id="demo-meera",
            name="Meera Kapoor",
            role="Skin & Hair Care Specialist",
            specialization="Facials, Hair Spa & Detan Care",
            experience="6+ Years Experience",
            working_hours="10:00 AM – 8:00 PM",
            availability="Available",
            active=True,
            is_demo=True,
            image="/images/team-meera.jpg",
            image_alt="Demonstration portrait for Meera Kapoor, skin and hair care specialist",
            sort_order=2,
        ),
        Stylist(
            id="demo-kabir",
            name="Kabir Sharma",
            role="Grooming Specialist",
            specialization="Precision Cuts & Beard Shaping",
            experience="7+ Years Experience",
            working_hours="10:00 AM – 8:00 PM",
            availability="Available",
            active=True,
            is_demo=True,
            image="/images/team-kabir.jpg",
            image_alt="Demonstration portrait for Kabir Sharma, grooming specialist",
            sort_order=3,
        ),
    ]
    db.add_all(stylists)


def _seed_gallery(db: Session) -> None:
    if db.scalar(select(GalleryItem.id).limit(1)) is not None:
        return

    gallery = [
        GalleryItem(
            id="gallery-atelier",
            title="Styling Studio",
            category="Salon Ambience",
            caption="Black, brushed gold, and warm cream tones creating a calm, elevated salon atmosphere.",
            image="/images/hero-salon.jpg",
            image_alt="Luxury styling floor with arched backlit gold mirrors and cream chairs",
            sort_order=1,
        ),
        GalleryItem(
            id="gallery-reception",
            title="Reception Lounge",
            category="Salon Ambience",
            caption="Dark marble finishes, brass sconces, and welcoming seating for every guest.",
            image="/images/gallery-interior-1.jpg",
            image_alt="Salon reception lounge with black marble desk and cream armchairs",
            sort_order=2,
        ),
        GalleryItem(
            id="gallery-hair-waves",
            title="Smooth Styling Finish",
            category="Hair & Grooming",
            caption="Glossy layered waves styled for soft movement and lasting shine.",
            image="/images/gallery-hair-1.jpg",
            image_alt="Glossy wavy hair transformation under soft golden studio light",
            object_position="object-top",
            sort_order=3,
        ),
        GalleryItem(
            id="gallery-mens-taper",
            title="Sharp Taper & Beard",
            category="Hair & Grooming",
            caption="Crisp taper fade paired with a clean, balanced beard contour.",
            image="/images/gallery-hair-2.jpg",
            image_alt="Stylish man with a modern textured taper haircut and sculpted beard",
            object_position="object-[center_22%]",
            sort_order=4,
        ),
        GalleryItem(
            id="gallery-facial-glow",
            title="Calm Facial Ritual",
            category="Skin & Beauty",
            caption="Restorative skincare sessions in warm cream linen and soft ambient light.",
            image="/images/service-facial.jpg",
            image_alt="Peaceful spa facial treatment with warm candlelight and cream linens",
            sort_order=5,
        ),
        GalleryItem(
            id="gallery-hair-spa",
            title="Nourishing Hair Care",
            category="Skin & Beauty",
            caption="Botanical oils, gentle combs, and warm towels curated for hair spa rituals.",
            image="/images/service-treatment.jpg",
            image_alt="Amber oil dropper bottles, gold comb, and cream towels on dark marble",
            sort_order=6,
        ),
    ]
    db.add_all(gallery)


def _seed_reviews(db: Session) -> None:
    if db.scalar(select(Review.id).limit(1)) is not None:
        return

    reviews = [
        Review(
            id="rev-1",
            customer_name="Sample Guest A",
            service="Men's Combo — ₹649",
            rating=5,
            comment="Clean, relaxing atmosphere and great value on the complete grooming combo.",
            date_label="Demo Sample",
            status="Approved",
        ),
        Review(
            id="rev-2",
            customer_name="Sample Guest B",
            service="Women's Combo — ₹799",
            rating=5,
            comment="Thoughtful service, hygienic setup, and a lovely hair spa and cleanup finish.",
            date_label="Demo Sample",
            status="Approved",
        ),
        Review(
            id="rev-3",
            customer_name="Sample Guest C",
            service="Haircut & Styling",
            rating=4,
            comment="Friendly stylist who listened carefully and delivered a neat, natural finish.",
            date_label="Demo Sample",
            status="Pending",
        ),
        Review(
            id="rev-4",
            customer_name="Sample Guest D",
            service="Facials & Cleanups",
            rating=5,
            comment="Peaceful ambience and gentle skincare care. Would visit again.",
            date_label="Demo Sample",
            status="Pending",
        ),
        Review(
            id="rev-5",
            customer_name="Sample Guest E",
            service="Threading & Waxing",
            rating=3,
            comment="Sample hidden review demonstrating moderation controls.",
            date_label="Demo Sample",
            status="Hidden",
        ),
    ]
    db.add_all(reviews)


def _seed_settings(db: Session) -> None:
    if db.get(SalonSettings, 1) is not None:
        return

    db.add(
        SalonSettings(
            id=1,
            salon_name="Unicuts Salon",
            tagline="Look Fresh, Feel Confident",
            subtitle="Hair | Skin | Grooming",
            address="Shop No. 1, The New Door Society",
            phone_1="+91 98966 11331",
            phone_2="+91 86900 21331",
            opening_hours_note="Call us directly for today's opening hours & slot availability.",
            online_booking_enabled=True,
        )
    )


def _seed_admin_user(db: Session) -> None:
    if db.scalar(select(AdminUser.id).limit(1)) is not None:
        return

    db.add(
        AdminUser(
            email=settings.ADMIN_EMAIL.lower(),
            full_name=settings.ADMIN_NAME,
            hashed_password=hash_password(settings.ADMIN_PASSWORD),
            role="admin",
            is_active=True,
        )
    )


def _seed_demo_operations(db: Session) -> None:
    if db.scalar(select(Appointment.id).limit(1)) is not None:
        return

    today = date.today()
    yesterday = today - timedelta(days=1)

    c1 = Customer(
        id="cust-1",
        full_name="Rohan Verma (Demo)",
        mobile="9876500101",
        email="rohan.demo@example.com",
        total_visits=2,
        last_visit_date=yesterday,
        notes="Prefers subtle scissor fade and evening slots.",
    )
    c2 = Customer(
        id="cust-2",
        full_name="Priya Nair (Demo)",
        mobile="9876500102",
        email="priya.demo@example.com",
        total_visits=1,
        last_visit_date=yesterday,
        notes="Requests gentle skincare products.",
    )
    db.add_all([c1, c2])
    db.flush()

    appointments = [
        Appointment(
            reference_code="UC-1041",
            customer_id=c1.id,
            item_kind="combo",
            combo_id="combo-mens",
            item_title="Men's Combo — ₹649",
            stylist_id="demo-aarav",
            stylist_name="Aarav Mehta",
            appointment_date=today,
            time_slot_id="slot-1000",
            time_label="10:00 AM",
            estimated_amount=649,
            status="Confirmed",
            notes="Classic short taper with neat beard trim.",
        ),
        Appointment(
            reference_code="UC-1042",
            customer_id=c2.id,
            item_kind="combo",
            combo_id="combo-womens",
            item_title="Women's Combo — ₹799",
            stylist_id="demo-meera",
            stylist_name="Meera Kapoor",
            appointment_date=today,
            time_slot_id="slot-1130",
            time_label="11:30 AM",
            estimated_amount=799,
            status="Pending",
            notes="Sensitive skin cleanup preferred.",
        ),
        Appointment(
            reference_code="UC-1043",
            customer_id=c1.id,
            item_kind="service",
            service_id="beard-grooming",
            item_title="Beard Grooming",
            stylist_id="demo-kabir",
            stylist_name="Kabir Sharma",
            appointment_date=yesterday,
            time_slot_id="slot-1230",
            time_label="12:30 PM",
            estimated_amount=None,
            status="Completed",
        ),
    ]
    db.add_all(appointments)

    db.add_all(
        [
            ActivityLog(
                message="Demo booking UC-1042 awaiting confirmation (Women's Combo).",
                kind="booking",
            ),
            ActivityLog(
                message="Booking UC-1043 marked Completed.",
                kind="booking",
            ),
            ActivityLog(
                message="Combo offers active: Men's ₹649 & Women's ₹799.",
                kind="catalog",
            ),
        ]
    )


def seed_database(db: Session, include_demo_operations: bool = False) -> None:
    """Idempotently populate initial catalog, settings, admin user, and optional demo records."""
    _seed_services(db)
    _seed_combos(db)
    _seed_stylists(db)
    _seed_gallery(db)
    _seed_reviews(db)
    _seed_settings(db)
    _seed_admin_user(db)
    if include_demo_operations:
        _seed_demo_operations(db)
    db.commit()


if __name__ == "__main__":
    import sys

    include_demo = settings.SEED_DEMO_OPERATIONS and "--prod" not in sys.argv
    with SessionLocal() as session:
        seed_database(session, include_demo_operations=include_demo)
    mode = "with demo operations" if include_demo else "production-clean"
    print(f"Unicuts Salon database seeded successfully ({mode}).")
