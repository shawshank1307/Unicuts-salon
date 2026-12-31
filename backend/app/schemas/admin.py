from datetime import datetime

from pydantic import BaseModel


class ChartPoint(BaseModel):
    label: str
    value: int


class ServiceRevenueOut(BaseModel):
    service: str
    bookings: int
    revenue: int


class ActivityLogOut(BaseModel):
    id: str
    message: str
    kind: str
    created_at: datetime

    model_config = {"from_attributes": True}


class AdminDashboardOut(BaseModel):
    todays_appointments: int
    pending_appointments: int
    total_customers: int
    active_stylists: int
    estimated_revenue: int
    weekly_appointments: list[ChartPoint]
    revenue_trends: list[ChartPoint]
    top_services: list[ServiceRevenueOut]
    recent_activity: list[ActivityLogOut]


class AdminRevenueOut(BaseModel):
    period: str
    total_estimated_revenue: int
    completed_revenue: int
    trends: list[ChartPoint]
    by_service: list[ServiceRevenueOut]
