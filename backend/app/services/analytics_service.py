from collections import defaultdict
from datetime import date, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.salon import ActivityLog, Appointment, Customer, Stylist
from app.schemas.admin import (
    ActivityLogOut,
    AdminDashboardOut,
    AdminRevenueOut,
    ChartPoint,
    ServiceRevenueOut,
)


def _compute_weekly_appointments(db: Session, today: date) -> list[ChartPoint]:
    """Compute appointment counts for the last 7 days ending today."""
    start_day = today - timedelta(days=6)
    rows = list(
        db.scalars(
            select(Appointment).where(
                Appointment.appointment_date >= start_day,
                Appointment.appointment_date <= today,
                Appointment.status != "Cancelled",
            )
        ).all()
    )
    counts: dict[date, int] = defaultdict(int)
    for appt in rows:
        counts[appt.appointment_date] += 1

    points: list[ChartPoint] = []
    for offset in range(7):
        day = start_day + timedelta(days=offset)
        points.append(ChartPoint(label=day.strftime("%a"), value=counts[day]))
    return points


def _compute_revenue_series(
    appointments: list[Appointment], period: str, today: date
) -> list[ChartPoint]:
    non_cancelled = [a for a in appointments if a.status != "Cancelled"]

    if period == "daily":
        buckets = ["Morning", "Afternoon", "Evening"]
        totals: dict[str, int] = {b: 0 for b in buckets}
        for appt in non_cancelled:
            if appt.appointment_date != today:
                continue
            amount = appt.estimated_amount or 0
            if "AM" in appt.time_label:
                totals["Morning"] += amount
            elif appt.time_label.startswith(("12:", "2:", "3:", "4:")):
                totals["Afternoon"] += amount
            else:
                totals["Evening"] += amount
        return [ChartPoint(label=b, value=totals[b]) for b in buckets]

    if period == "monthly":
        points: list[ChartPoint] = []
        for week_idx in range(3, -1, -1):
            week_end = today - timedelta(days=week_idx * 7)
            week_start = week_end - timedelta(days=6)
            total = sum(
                (a.estimated_amount or 0)
                for a in non_cancelled
                if week_start <= a.appointment_date <= week_end
            )
            points.append(ChartPoint(label=f"Wk {4 - week_idx}", value=total))
        return points

    # Default: weekly (last 7 days)
    start_day = today - timedelta(days=6)
    totals_by_day: dict[date, int] = defaultdict(int)
    for appt in non_cancelled:
        if start_day <= appt.appointment_date <= today:
            totals_by_day[appt.appointment_date] += appt.estimated_amount or 0

    return [
        ChartPoint(
            label=(start_day + timedelta(days=offset)).strftime("%a"),
            value=totals_by_day[start_day + timedelta(days=offset)],
        )
        for offset in range(7)
    ]


def _compute_service_breakdown(appointments: list[Appointment]) -> list[ServiceRevenueOut]:
    grouped: dict[str, dict[str, int]] = defaultdict(lambda: {"bookings": 0, "revenue": 0})
    for appt in appointments:
        if appt.status == "Cancelled":
            continue
        grouped[appt.item_title]["bookings"] += 1
        grouped[appt.item_title]["revenue"] += appt.estimated_amount or 0

    rows = [
        ServiceRevenueOut(
            service=service,
            bookings=stats["bookings"],
            revenue=stats["revenue"],
        )
        for service, stats in grouped.items()
    ]
    rows.sort(key=lambda item: (item.revenue, item.bookings), reverse=True)
    return rows


def get_dashboard_summary(db: Session) -> AdminDashboardOut:
    """Aggregate live operational KPIs and chart data for /admin."""
    today = date.today()
    appointments = list(db.scalars(select(Appointment)).all())
    todays_appointments = sum(
        1
        for a in appointments
        if a.appointment_date == today and a.status != "Cancelled"
    )
    pending_appointments = sum(1 for a in appointments if a.status == "Pending")
    estimated_revenue = sum(
        (a.estimated_amount or 0) for a in appointments if a.status != "Cancelled"
    )

    total_customers = db.scalar(select(func.count(Customer.id))) or 0
    active_stylists = (
        db.scalar(select(func.count(Stylist.id)).where(Stylist.active.is_(True))) or 0
    )

    recent_logs = list(
        db.scalars(
            select(ActivityLog).order_by(ActivityLog.created_at.desc()).limit(10)
        ).all()
    )

    return AdminDashboardOut(
        todays_appointments=todays_appointments,
        pending_appointments=pending_appointments,
        total_customers=total_customers,
        active_stylists=active_stylists,
        estimated_revenue=estimated_revenue,
        weekly_appointments=_compute_weekly_appointments(db, today),
        revenue_trends=_compute_revenue_series(appointments, "weekly", today),
        top_services=_compute_service_breakdown(appointments)[:6],
        recent_activity=[ActivityLogOut.model_validate(log) for log in recent_logs],
    )


def get_revenue_analytics(db: Session, period: str = "weekly") -> AdminRevenueOut:
    """Compute revenue trends and per-service breakdown for the requested period."""
    today = date.today()
    appointments = list(db.scalars(select(Appointment)).all())
    total_estimated = sum(
        (a.estimated_amount or 0) for a in appointments if a.status != "Cancelled"
    )
    completed_revenue = sum(
        (a.estimated_amount or 0) for a in appointments if a.status == "Completed"
    )

    return AdminRevenueOut(
        period=period,
        total_estimated_revenue=total_estimated,
        completed_revenue=completed_revenue,
        trends=_compute_revenue_series(appointments, period, today),
        by_service=_compute_service_breakdown(appointments),
    )
