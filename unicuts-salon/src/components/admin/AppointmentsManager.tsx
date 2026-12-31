"use client";

import { useState } from "react";
import type { AdminAppointment, AppointmentStatus } from "@/types/admin";
import { CloseIcon, SearchIcon } from "@/components/Icons";

interface AppointmentsManagerProps {
  appointments: AdminAppointment[];
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
  onReschedule: (id: string, date: string, time: string) => void;
}

const STATUS_FILTERS: Array<"All" | AppointmentStatus> = [
  "All",
  "Pending",
  "Confirmed",
  "Completed",
  "Cancelled",
];

const STATUS_BADGE: Record<AppointmentStatus, string> = {
  Pending: "border-amber-400/35 bg-amber-500/12 text-amber-200",
  Confirmed: "border-gold/45 bg-gold/15 text-gold-light",
  Completed: "border-emerald-400/35 bg-emerald-500/12 text-emerald-200",
  Cancelled: "border-red-400/35 bg-red-500/12 text-red-200",
};

const RESCHEDULE_TIMES = [
  "10:00 AM",
  "10:45 AM",
  "11:30 AM",
  "12:30 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:30 PM",
  "6:30 PM",
  "7:30 PM",
];

export default function AppointmentsManager({
  appointments,
  onUpdateStatus,
  onReschedule,
}: AppointmentsManagerProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | AppointmentStatus>("All");
  const [viewing, setViewing] = useState<AdminAppointment | null>(null);
  const [rescheduling, setRescheduling] = useState<AdminAppointment | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState(RESCHEDULE_TIMES[0]);

  const filtered = appointments.filter((appt) => {
    const matchesStatus = statusFilter === "All" || appt.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      appt.id.toLowerCase().includes(q) ||
      appt.customerName.toLowerCase().includes(q) ||
      appt.mobile.toLowerCase().includes(q) ||
      appt.service.toLowerCase().includes(q) ||
      appt.stylist.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const openReschedule = (appt: AdminAppointment) => {
    setRescheduling(appt);
    setNewDate(appt.date);
    setNewTime(appt.time);
  };

  const confirmReschedule = () => {
    if (!rescheduling || !newDate) return;
    onReschedule(rescheduling.id, newDate, newTime);
    setRescheduling(null);
  };

  return (
    <div className="space-y-6">
      {/* Search + Status Filter Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-charcoal-border bg-obsidian-soft p-5 shadow-[var(--shadow-card)] lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sand/70" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ID, name, mobile, service..."
            aria-label="Search appointments"
            className="w-full rounded-xl border border-charcoal-border bg-obsidian py-2.5 pl-10 pr-4 text-sm text-cream placeholder:text-sand/50 focus:border-gold focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter appointments by status">
          {STATUS_FILTERS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(status)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? "bg-gold text-obsidian shadow-[var(--shadow-gold)]"
                    : "glass-chip text-sand hover:border-gold/55 hover:text-cream"
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-hidden rounded-2xl border border-charcoal-border bg-obsidian-soft shadow-[var(--shadow-card)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gold/15 bg-obsidian/60 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                <th className="px-5 py-4">Booking ID</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Mobile</th>
                <th className="px-5 py-4">Service</th>
                <th className="px-5 py-4">Stylist</th>
                <th className="px-5 py-4">Date &amp; Time</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-border">
              {filtered.map((appt) => (
                <tr key={appt.id} className="transition-colors hover:bg-charcoal/45">
                  <td className="px-5 py-4 font-mono text-xs font-semibold text-gold-light">
                    {appt.id}
                  </td>
                  <td className="px-5 py-4 font-medium text-cream">{appt.customerName}</td>
                  <td className="px-5 py-4 text-xs text-sand">{appt.mobile}</td>
                  <td className="px-5 py-4 text-xs text-cream/90">{appt.service}</td>
                  <td className="px-5 py-4 text-xs text-sand">{appt.stylist}</td>
                  <td className="px-5 py-4 text-xs text-cream/90">
                    <span className="block">{appt.date}</span>
                    <span className="text-sand">{appt.time}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${STATUS_BADGE[appt.status]}`}
                    >
                      {appt.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setViewing(appt)}
                        className="cursor-pointer rounded-lg border border-charcoal-border px-2.5 py-1 text-[11px] text-cream hover:border-gold/55 hover:text-gold-light"
                      >
                        Details
                      </button>
                      {appt.status === "Pending" && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(appt.id, "Confirmed")}
                          className="cursor-pointer rounded-lg border border-gold/45 bg-gold/12 px-2.5 py-1 text-[11px] text-gold-light hover:bg-gold hover:text-obsidian"
                        >
                          Confirm
                        </button>
                      )}
                      {(appt.status === "Pending" || appt.status === "Confirmed") && (
                        <>
                          <button
                            type="button"
                            onClick={() => openReschedule(appt)}
                            className="cursor-pointer rounded-lg border border-charcoal-border px-2.5 py-1 text-[11px] text-sand hover:border-gold/55 hover:text-cream"
                          >
                            Reschedule
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(appt.id, "Completed")}
                            className="cursor-pointer rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-200 hover:bg-emerald-500/20"
                          >
                            Complete
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(appt.id, "Cancelled")}
                            className="cursor-pointer rounded-lg border border-red-400/35 bg-red-500/10 px-2.5 py-1 text-[11px] text-red-200 hover:bg-red-500/20"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-sm text-sand">
                    No demo appointments match your search or status filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Details Modal */}
      {viewing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Appointment details"
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/78 p-4 backdrop-blur-sm"
          onClick={() => setViewing(null)}
        >
          <div
            className="glass-panel elevation-modal relative w-full max-w-md rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setViewing(null)}
              aria-label="Close details"
              className="glass-chip absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-cream hover:text-gold"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
              Simulated Record • {viewing.id}
            </p>
            <h3 className="mt-1 font-serif text-3xl text-cream">{viewing.customerName}</h3>
            <dl className="mt-5 divide-y divide-cream/10 text-sm">
              <div className="flex justify-between py-2.5">
                <dt className="text-sand">Mobile</dt>
                <dd className="text-cream">{viewing.mobile}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-sand">Service</dt>
                <dd className="text-right text-cream">{viewing.service}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-sand">Stylist</dt>
                <dd className="text-cream">{viewing.stylist}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-sand">Date &amp; Time</dt>
                <dd className="text-cream">
                  {viewing.date} • {viewing.time}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-sand">Status</dt>
                <dd className="text-gold-light">{viewing.status}</dd>
              </div>
              {viewing.notes && (
                <div className="py-2.5">
                  <dt className="text-sand">Notes</dt>
                  <dd className="mt-1 italic text-cream/90">{viewing.notes}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduling && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Reschedule appointment"
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/78 p-4 backdrop-blur-sm"
          onClick={() => setRescheduling(null)}
        >
          <div
            className="glass-panel elevation-modal relative w-full max-w-md rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setRescheduling(null)}
              aria-label="Close reschedule dialog"
              className="glass-chip absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-cream hover:text-gold"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
              Reschedule Appointment • {rescheduling.id}
            </p>
            <h3 className="mt-1 font-serif text-3xl text-cream">{rescheduling.customerName}</h3>
            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="resched-date" className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                  New Date
                </label>
                <input
                  id="resched-date"
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none [color-scheme:dark]"
                />
              </div>
              <div>
                <label htmlFor="resched-time" className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                  New Time
                </label>
                <select
                  id="resched-time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none"
                >
                  {RESCHEDULE_TIMES.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={confirmReschedule}
                className="btn-cta-gold w-full cursor-pointer rounded-full bg-gold px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-light"
              >
                Save Reschedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
