from datetime import date, timedelta

from fastapi.testclient import TestClient


def test_database_health(client: TestClient) -> None:
    response = client.get("/api/v1/health/db")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy", "database": "connected"}


def test_public_catalog_and_filters(client: TestClient) -> None:
    response = client.get("/api/v1/catalog")
    assert response.status_code == 200
    data = response.json()

    assert data["settings"]["salon_name"] == "Unicuts Salon"
    assert len(data["services"]) == 7
    assert len(data["combos"]) == 2
    assert len(data["stylists"]) == 3
    assert len(data["gallery"]) == 6
    # Only Approved reviews are exposed publicly (2 of 5 seeded reviews are Approved).
    assert len(data["reviews"]) == 2
    assert all(r["status"] == "Approved" for r in data["reviews"])

    hair_services = client.get("/api/v1/services", params={"category": "Hair"})
    assert hair_services.status_code == 200
    assert len(hair_services.json()) == 2


def test_booking_lifecycle_and_conflict_prevention(client: TestClient) -> None:
    target_date = (date.today() + timedelta(days=2)).isoformat()

    slots_before = client.get(
        "/api/v1/bookings/slots",
        params={"date": target_date, "stylist_id": "demo-aarav"},
    )
    assert slots_before.status_code == 200
    slot_1000 = next(s for s in slots_before.json() if s["id"] == "slot-1000")
    assert slot_1000["available"] is True

    booking_payload = {
        "item_kind": "combo",
        "item_id": "combo-mens",
        "stylist_id": "demo-aarav",
        "date": target_date,
        "time_slot_id": "slot-1000",
        "full_name": "Arjun Patel",
        "mobile": "+91 98765-43210",
        "email": "arjun@example.com",
        "notes": "Neat taper fade",
    }
    created = client.post("/api/v1/bookings", json=booking_payload)
    assert created.status_code == 201
    booking = created.json()
    assert booking["reference_code"].startswith("UC-")
    assert booking["estimated_amount"] == 649
    assert booking["customer_mobile"] == "+91 98765 43210"
    assert booking["status"] == "Pending"

    # Slot should now be marked unavailable for that stylist.
    slots_after = client.get(
        "/api/v1/bookings/slots",
        params={"date": target_date, "stylist_id": "demo-aarav"},
    )
    assert slots_after.status_code == 200
    assert (
        next(s for s in slots_after.json() if s["id"] == "slot-1000")["available"]
        is False
    )

    # Double-booking the same stylist + date + slot must return 409 Conflict.
    conflict = client.post("/api/v1/bookings", json=booking_payload)
    assert conflict.status_code == 409

    # Lookup works with matching mobile, fails with mismatched mobile.
    lookup_ok = client.get(
        f"/api/v1/bookings/{booking['reference_code']}",
        params={"mobile": "9876543210"},
    )
    assert lookup_ok.status_code == 200
    assert lookup_ok.json()["id"] == booking["id"]

    lookup_wrong = client.get(
        f"/api/v1/bookings/{booking['reference_code']}",
        params={"mobile": "9999999999"},
    )
    assert lookup_wrong.status_code == 404


def test_booking_validation_guards(client: TestClient) -> None:
    past_date = (date.today() - timedelta(days=1)).isoformat()
    past_resp = client.post(
        "/api/v1/bookings",
        json={
            "item_kind": "service",
            "item_id": "haircut-styling",
            "stylist_id": "no-preference",
            "date": past_date,
            "time_slot_id": "slot-1000",
            "full_name": "Test User",
            "mobile": "9876543210",
        },
    )
    assert past_resp.status_code == 400

    bad_mobile = client.post(
        "/api/v1/bookings",
        json={
            "item_kind": "service",
            "item_id": "haircut-styling",
            "stylist_id": "no-preference",
            "date": (date.today() + timedelta(days=1)).isoformat(),
            "time_slot_id": "slot-1000",
            "full_name": "Test User",
            "mobile": "12345",
        },
    )
    assert bad_mobile.status_code == 422


def test_public_review_starts_pending(client: TestClient) -> None:
    created = client.post(
        "/api/v1/reviews",
        json={
            "customer_name": "Kiran Rao",
            "service": "Hair Spa & Hair Care",
            "rating": 5,
            "comment": "Very relaxing hair spa and courteous staff.",
        },
    )
    assert created.status_code == 201
    assert created.json()["status"] == "Pending"

    public_reviews = client.get("/api/v1/reviews").json()
    assert all(r["customer_name"] != "Kiran Rao" for r in public_reviews)
