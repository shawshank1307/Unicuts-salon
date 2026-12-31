"use client";

import { useEffect, useState } from "react";
import {
  REVENUE_TRENDS_DEMO,
  SERVICE_REVENUE_DEMO,
} from "@/data/adminDemo";
import { fetchAdminRevenue, type ApiRevenueResponse } from "@/lib/apiClient";
import { GoldAreaChart } from "./AdminCharts";

type TrendRange = "daily" | "weekly" | "monthly";

interface RevenueViewProps {
  token?: string | null;
}

export default function RevenueView({ token = null }: RevenueViewProps) {
  const [range, setRange] = useState<TrendRange>("weekly");
  const [liveRevenue, setLiveRevenue] = useState<ApiRevenueResponse | null>(null);

  useEffect(() => {
    if (!token) return;
    let active = true;
    fetchAdminRevenue(token, range)
      .then((res) => {
        if (active) setLiveRevenue(res);
      })
      .catch(() => {
        // Retain fallback if request fails
      });
    return () => {
      active = false;
    };
  }, [token, range]);

  const series = liveRevenue?.trends ?? REVENUE_TRENDS_DEMO[range];
  const serviceRows = liveRevenue?.by_service ?? SERVICE_REVENUE_DEMO;
  const periodTotal = series.reduce((sum, p) => sum + p.value, 0);
  const avgPoint = Math.round(periodTotal / Math.max(series.length, 1));
  const peak = Math.max(...series.map((p) => p.value), 0);
  const maxSvcRev = Math.max(...serviceRows.map((s) => s.revenue), 1);

  return (
    <div className="space-y-6">
      {!liveRevenue && (
        <div className="rounded-xl border border-gold/25 bg-gold/8 px-4 py-3 text-xs text-gold-light">
          <strong>Simulated Revenue Data:</strong> Showing fallback preview totals.
        </div>
      )}

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="elevation-soft rounded-2xl border border-charcoal-border bg-obsidian-soft p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-sand">
            {range} Total
          </p>
          <p className="mt-2 font-serif text-4xl font-semibold text-gold-light">
            ₹{periodTotal.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="elevation-soft rounded-2xl border border-charcoal-border bg-obsidian-soft p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-sand">
            Period Average
          </p>
          <p className="mt-2 font-serif text-4xl font-semibold text-cream">
            ₹{avgPoint.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="elevation-soft rounded-2xl border border-charcoal-border bg-obsidian-soft p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-sand">
            {liveRevenue ? "Completed Revenue" : "Peak Interval"}
          </p>
          <p className="mt-2 font-serif text-4xl font-semibold text-cream">
            ₹{(liveRevenue ? liveRevenue.completed_revenue : peak).toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Interactive Trend Switcher */}
      <div className="rounded-2xl border border-charcoal-border bg-obsidian-soft p-6 shadow-[var(--shadow-card)]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl text-cream">Revenue Trend</h2>
            <p className="text-xs text-sand">Switch between daily, weekly, and monthly views</p>
          </div>
          <div className="flex gap-2">
            {(["daily", "weekly", "monthly"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRange(tab)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] ${
                  range === tab
                    ? "bg-gold text-obsidian shadow-[var(--shadow-gold)]"
                    : "glass-chip text-sand hover:text-cream"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
        <GoldAreaChart data={series} />
      </div>

      {/* Service-Wise Breakdown */}
      <div className="rounded-2xl border border-charcoal-border bg-obsidian-soft p-6 shadow-[var(--shadow-card)]">
        <h2 className="mb-5 font-serif text-2xl text-cream">Service-Wise Revenue</h2>
        <div className="space-y-4">
          {serviceRows.map((row) => {
            const pct = Math.round((row.revenue / maxSvcRev) * 100);
            return (
              <div key={row.service}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                  <span className="font-medium text-cream">{row.service}</span>
                  <span className="text-xs text-sand">
                    {row.bookings} bookings •{" "}
                    <strong className="text-gold-light">
                      ₹{row.revenue.toLocaleString("en-IN")}
                    </strong>
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-charcoal">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-gold-dark to-gold-light"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
          {serviceRows.length === 0 && (
            <p className="text-xs text-sand">No non-cancelled booking revenue recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
