"use client";

import { useState } from "react";
import type { AdminCustomer } from "@/types/admin";
import { CloseIcon, SearchIcon } from "@/components/Icons";

interface CustomersManagerProps {
  customers: AdminCustomer[];
  onUpdateNotes: (id: string, notes: string) => void;
}

export default function CustomersManager({
  customers,
  onUpdateNotes,
}: CustomersManagerProps) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState("");

  const filtered = customers.filter((c) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.mobile.toLowerCase().includes(q) ||
      (c.email ?? "").toLowerCase().includes(q)
    );
  });

  const activeCustomer = customers.find((c) => c.id === selectedId) ?? null;

  const openCustomer = (customer: AdminCustomer) => {
    setSelectedId(customer.id);
    setDraftNotes(customer.notes);
  };

  const saveNotes = () => {
    if (!activeCustomer) return;
    onUpdateNotes(activeCustomer.id, draftNotes.trim());
    setSelectedId(null);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-charcoal-border bg-obsidian-soft p-5 shadow-[var(--shadow-card)]">
        <div className="relative max-w-sm">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sand/70" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customer name, mobile, email..."
            aria-label="Search customers"
            className="w-full rounded-xl border border-charcoal-border bg-obsidian py-2.5 pl-10 pr-4 text-sm text-cream placeholder:text-sand/50 focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((customer) => (
          <article
            key={customer.id}
            className="elevation-soft flex h-full flex-col justify-between rounded-2xl border border-charcoal-border bg-obsidian-soft p-6 hover:border-gold/45"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/45 bg-gold/10 font-serif text-xl text-gold-light">
                    {customer.name.charAt(0)}
                  </span>
                  <div>
                    <h3 className="font-serif text-2xl leading-tight text-cream">
                      {customer.name}
                    </h3>
                    <p className="text-xs text-sand">{customer.mobile}</p>
                  </div>
                </div>
                <span className="rounded-full border border-gold/30 bg-obsidian px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-light">
                  {customer.totalVisits} visits
                </span>
              </div>

              {customer.email && (
                <p className="mt-3 text-xs text-sand">{customer.email}</p>
              )}

              <p className="mt-4 text-xs text-sand">
                Last visit: <span className="text-cream">{customer.lastVisit}</span>
              </p>

              <p className="mt-3 rounded-xl border border-charcoal-border bg-obsidian/70 p-3 text-xs leading-relaxed text-cream/85">
                {customer.notes || "No notes recorded yet."}
              </p>
            </div>

            <button
              type="button"
              onClick={() => openCustomer(customer)}
              className="mt-5 w-full cursor-pointer rounded-xl border border-gold/35 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-gold-light transition-colors hover:border-gold hover:bg-gold/12"
            >
              History &amp; Notes
            </button>
          </article>
        ))}
      </div>

      {/* Customer History & Notes Modal */}
      {activeCustomer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Customer history and notes"
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/78 p-4 backdrop-blur-sm"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="glass-panel elevation-modal relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close customer dialog"
              className="glass-chip absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-cream hover:text-gold"
            >
              <CloseIcon className="h-4 w-4" />
            </button>

            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
              Customer Profile
            </p>
            <h3 className="mt-1 font-serif text-3xl text-cream">{activeCustomer.name}</h3>
            <p className="mt-1 text-xs text-sand">
              {activeCustomer.mobile}
              {activeCustomer.email ? ` • ${activeCustomer.email}` : ""}
            </p>

            <div className="mt-5">
              <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                Booking History ({activeCustomer.history.length})
              </h4>
              <ul className="mt-3 divide-y divide-cream/10 rounded-xl border border-charcoal-border bg-obsidian/70 px-4">
                {activeCustomer.history.map((rec) => (
                  <li key={rec.bookingId} className="flex items-center justify-between gap-3 py-3 text-xs">
                    <div>
                      <p className="font-medium text-cream">{rec.service}</p>
                      <p className="text-sand">
                        {rec.bookingId} • {rec.date}
                      </p>
                    </div>
                    <span className="rounded-full border border-gold/30 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.12em] text-gold-light">
                      {rec.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5">
              <label htmlFor="cust-notes" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                Staff Notes
              </label>
              <textarea
                id="cust-notes"
                rows={3}
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
                className="w-full resize-none rounded-xl border border-charcoal-border bg-obsidian px-4 py-3 text-sm text-cream focus:border-gold focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={saveNotes}
              className="btn-cta-gold mt-4 w-full cursor-pointer rounded-full bg-gold px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-light"
            >
              Save Notes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
