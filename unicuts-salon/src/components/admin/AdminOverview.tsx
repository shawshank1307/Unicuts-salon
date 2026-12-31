"use client";

import {
  REVENUE_TRENDS_DEMO,
  SERVICE_REVENUE_DEMO,
  WEEKLY_APPOINTMENTS_DEMO,
} from "@/data/adminDemo";
import type { ApiDashboardSummary } from "@/lib/apiClient";
import { toLocalIsoDate } from "@/lib/bookingService";
import type {
  ActivityLogItem,
  AdminAppointment,
  AdminCustomer,
  AdminSectionId,
  AdminStaff,
} from "@/types/admin";
import { GoldAreaChart, GoldBarChart } from "./AdminCharts";

interface AdminOverviewProps {
  appointments: AdminAppointment[];
  customers: AdminCustomer[];
  staff: AdminStaff[];
  activity: ActivityLogItem[];
  dashboard?: ApiDashboardSummary | null;
  onNavigate: (section: AdminSectionId) => void;
}

const STATUS_BADGE: Record<AdminAppointment["status"], string> = {
  Pending: "border-amber-400/35 bg-amber-500/12 text-amber-200",
  Confirmed: "border-gold/45 bg-gold/15 text-gold-light",
  Completed: "border-emerald-400/35 bg-emerald-500/12 text-emerald-200",
  Cancelled: "border-red-400/35 bg-red-500/12 text-red-200",
};

export default function AdminOverview({
  appointments,
  customers,
  staff,
  activity,
  dashboard = null,
  onNavigate,
}: AdminOverviewProps) {
  const todayDate = toLocalIsoDate(new Date());
  const todaysAppointments = appointments.filter((a) => a.date === todayDate);
  const pendingCount =
    dashboard?.pending_appointments ??
    appointments.filter((a) => a.status === "Pending").length;
  const completedCount = appointments.filter((a) => a.status === "Completed").length;
  const activeStaffCount =
    dashboard?.active_stylists ?? staff.filter((s) => s.active).length;

  const estimatedTotalRevenue =
    dashboard?.estimated_revenue ??
    todaysAppointments
      .filter((a) => a.status !== "Cancelled")
      .reduce((sum, a) => sum + (a.estimatedAmount ?? 0), 0);

  const kpis = [
    {
      label: "Today's Appointments",
      value: String(dashboard?.todays_appointments ?? todaysAppointments.length),
      note: dashboard ? "Live schedule" : "Demo schedule",
    },
    {
      label: "Total Customers",
      value: String(dashboard?.total_customers ?? customers.length),
      note: dashboard ? "Registered guests" : "Sample directory",
    },
    {
      label: dashboard ? "Total Est. Revenue" : "Today's Est. Revenue",
      value: `₹${estimatedTotalRevenue.toLocaleString("en-IN")}`,
      note: "Known prices",
    },
    { label: "Pending Appointments", value: String(pendingCount), note: "Awaiting action" },
    { label: "Active Staff", value: String(activeStaffCount), note: `of ${staff.length} staff` },
    { label: "Completed Appointments", value: String(completedCount), note: "Total completed" },
  ];

  const upcoming = appointments
    .filter((a) => a.status === "Pending" || a.status === "Confirmed")
    .slice(0, 5);
  const weeklyChart = dashboard?.weekly_appointments ?? WEEKLY_APPOINTMENTS_DEMO;
  const revenueChart = dashboard?.revenue_trends ?? REVENUE_TRENDS_DEMO.weekly;
  const topServices = dashboard?.top_services ?? SERVICE_REVENUE_DEMO;
  const maxBookings = Math.max(...topServices.map((s) => s.bookings), 1);

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="elevation-soft rounded-2xl border border-charcoal-border bg-obsidian-soft p-5 hover:border-gold/45"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-sand">
              {kpi.label}
            </p>
            <div className="mt-3 flex items-baseline justify-between gap-3">
              <span className="font-serif text-4xl font-semibold text-gold-light">
                {kpi.value}
              </span>
              <span className="text-[11px] text-sand/70">{kpi.note}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-charcoal-border bg-obsidian-soft p-6 shadow-[var(--shadow-card)]">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl text-cream">Weekly Appointments</h2>
              <p className="text-xs text-sand">Appointment volume (last 7 days)</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("appointments")}
              className="glass-chip cursor-pointer rounded-full border-gold/30 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-light hover:border-gold"
            >
              Manage
            </button>
          </div>
          <GoldBarChart data={weeklyChart} valueSuffix=" bookings" />
        </div>

        <div className="rounded-2xl border border-charcoal-border bg-obsidian-soft p-6 shadow-[var(--shadow-card)]">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl text-cream">Revenue Trend</h2>
              <p className="text-xs text-sand">Weekly estimate in ₹</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("revenue")}
              className="glass-chip cursor-pointer rounded-full border-gold/30 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-light hover:border-gold"
            >
              View Details
            </button>
          </div>
          <GoldAreaChart data={revenueChart} />
        </div>
      </div>

      {/* Bottom 3 Panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Upcoming Appointments */}
        <div className="rounded-2xl border border-charcoal-border bg-obsidian-soft p-6 shadow-[var(--shadow-card)] lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-2xl text-cream">Upcoming Appointments</h2>
            <button
              type="button"
              onClick={() => onNavigate("appointments")}
              className="cursor-pointer text-xs uppercase tracking-[0.16em] text-gold hover:text-gold-light"
            >
              All →
            </button>
          </div>
          <ul className="divide-y divide-charcoal-border">
            {upcoming.map((appt) => (
              <li key={appt.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-cream">{appt.customerName}</p>
                  <p className="truncate text-xs text-sand">
                    {appt.service} • {appt.time}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${STATUS_BADGE[appt.status]}`}>
                  {appt.status}
                </span>
              </li>
            ))}
            {upcoming.length === 0 && (
              <li className="py-6 text-center text-xs text-sand">No upcoming appointments in demo list.</li>
            )}
          </ul>
        </div>

        {/* Popular Services */}
        <div className="rounded-2xl border border-charcoal-border bg-obsidian-soft p-6 shadow-[var(--shadow-card)] lg:col-span-4">
          <h2 className="mb-4 font-serif text-2xl text-cream">Popular Services</h2>
          <ul className="space-y-4">
            {topServices.slice(0, 5).map((item) => {
              const pct = Math.round((item.bookings / maxBookings) * 100);
              return (
                <li key={item.service}>
                  <div className="flex justify-between gap-2 text-xs">
                    <span className="truncate text-cream/90">{item.service}</span>
                    <span className="shrink-0 font-semibold text-gold-light">{item.bookings}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-charcoal">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-gold-dark to-gold-light"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Recent Activity */}
        <div className="rounded-2xl border border-charcoal-border bg-obsidian-soft p-6 shadow-[var(--shadow-card)] lg:col-span-3">
          <h2 className="mb-4 font-serif text-2xl text-cream">Recent Activity</h2>
          <ul className="space-y-3.5">
            {activity.slice(0, 6).map((item) => (
              <li key={item.id} className="border-l-2 border-gold/40 pl-3">
                <p className="text-xs leading-relaxed text-cream/90">{item.message}</p>
                <span className="text-[10px] text-sand/70">{item.timestamp}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
