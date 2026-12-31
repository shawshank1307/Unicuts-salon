from datetime import date, timedelta

from fastapi.testclient import TestClient

from app.core.config import settings


def test_admin_requires_authentication(client: TestClient) -> None:
    response = client.get("/api/v1/admin/dashboard")
    assert response.status_code == 401


def test_admin_login_and_me(client: TestClient) -> None:
    bad_login = client.post(
        "/api/v1/auth/login",
        json={"email": settings.ADMIN_EMAIL, "password": "wrong-password"},
    )
    assert bad_login.status_code == 401

    good_login = client.post(
        "/api/v1/auth/login",
        json={"email": settings.ADMIN_EMAIL, "password": settings.ADMIN_PASSWORD},
    )
    assert good_login.status_code == 200
    token = good_login.json()["access_token"]

    me = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert me.status_code == 200
    assert me.json()["email"] == settings.ADMIN_EMAIL.lower()


def test_admin_dashboard_and_appointment_completion(
    client: TestClient, admin_headers: dict[str, str]
) -> None:
    dashboard = client.get("/api/v1/admin/dashboard", headers=admin_headers)
    assert dashboard.status_code == 200
    summary = dashboard.json()
    assert summary["total_customers"] >= 2
    assert len(summary["weekly_appointments"]) == 7

    appointments = client.get("/api/v1/admin/appointments", headers=admin_headers).json()
    pending = next(a for a in appointments if a["status"] == "Pending")

    customers_before = client.get("/api/v1/admin/customers", headers=admin_headers).json()
    target_cust = next(
        c for c in customers_before if c["full_name"] == pending["customer_name"]
    )
    visits_before = target_cust["total_visits"]

    updated = client.patch(
        f"/api/v1/admin/appointments/{pending['id']}",
        headers=admin_headers,
        json={"status": "Completed", "notes": "Completed smoothly"},
    )
    assert updated.status_code == 200
    assert updated.json()["status"] == "Completed"

    customer_after = client.get(
        f"/api/v1/admin/customers/{target_cust['id']}",
        headers=admin_headers,
    ).json()
    assert customer_after["total_visits"] == visits_before + 1

    revenue = client.get(
        "/api/v1/admin/revenue",
        params={"period": "weekly"},
        headers=admin_headers,
    )
    assert revenue.status_code == 200
    assert revenue.json()["completed_revenue"] >= 799


def test_admin_catalog_staff_and_review_moderation(
    client: TestClient, admin_headers: dict[str, str]
) -> None:
    # Create, update, and delete a service.
    created_service = client.post(
        "/api/v1/admin/services",
        headers=admin_headers,
        json={
            "id": "keratin-ritual",
            "title": "Keratin Smoothing",
            "category": "Hair",
            "price_label": "₹2,499",
            "price_amount": 2499,
            "duration_minutes": 120,
            "duration_label": "120 min",
            "description": "Frizz-control keratin ritual for lasting smoothness.",
            "image": "/images/service-treatment.jpg",
        },
    )
    assert created_service.status_code == 201

    patched = client.patch(
        "/api/v1/admin/services/keratin-ritual",
        headers=admin_headers,
        json={"price_label": "₹2,299", "price_amount": 2299},
    )
    assert patched.status_code == 200
    assert patched.json()["price_amount"] == 2299

    deleted = client.delete(
        "/api/v1/admin/services/keratin-ritual",
        headers=admin_headers,
    )
    assert deleted.status_code == 204

    # Deleting a stylist with appointments keeps historical appointments intact.
    del_stylist = client.delete(
        "/api/v1/admin/staff/demo-aarav",
        headers=admin_headers,
    )
    assert del_stylist.status_code == 204

    # Approve pending review and confirm it becomes publicly visible.
    moderated = client.patch(
        "/api/v1/admin/reviews/rev-3",
        headers=admin_headers,
        json={"status": "Approved"},
    )
    assert moderated.status_code == 200
    public_reviews = client.get("/api/v1/reviews").json()
    assert any(r["id"] == "rev-3" for r in public_reviews)


def test_admin_settings_pause_online_booking(
    client: TestClient, admin_headers: dict[str, str]
) -> None:
    updated_settings = client.put(
        "/api/v1/admin/settings",
        headers=admin_headers,
        json={"online_booking_enabled": False},
    )
    assert updated_settings.status_code == 200
    assert updated_settings.json()["online_booking_enabled"] is False

    blocked = client.post(
        "/api/v1/bookings",
        json={
            "item_kind": "service",
            "item_id": "haircut-styling",
            "stylist_id": "no-preference",
            "date": (date.today() + timedelta(days=1)).isoformat(),
            "time_slot_id": "slot-1000",
            "full_name": "Blocked Test",
            "mobile": "9876543210",
        },
    )
    assert blocked.status_code == 503
