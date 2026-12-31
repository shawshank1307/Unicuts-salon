"use client";

import { useState, type FormEvent } from "react";
import type { SalonSettingsDemo } from "@/types/admin";

interface SettingsViewProps {
  settings: SalonSettingsDemo;
  onSave: (next: SalonSettingsDemo) => void;
}

export default function SettingsView({ settings, onSave }: SettingsViewProps) {
  const [form, setForm] = useState<SalonSettingsDemo>(settings);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSave(form);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl space-y-6 rounded-2xl border border-charcoal-border bg-obsidian-soft p-6 shadow-[var(--shadow-card)] sm:p-8"
    >
      <div className="rounded-xl border border-gold/25 bg-gold/8 px-4 py-3 text-xs text-gold-light">
        <strong>Salon Settings:</strong> Saving updates the database settings
        and controls online booking availability on <code>/book</code>.
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
            Salon Name
          </label>
          <input
            type="text"
            value={form.salonName}
            onChange={(e) => setForm({ ...form, salonName: e.target.value })}
            className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-3 text-sm text-cream focus:border-gold focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
            Subtitle
          </label>
          <input
            type="text"
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-3 text-sm text-cream focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
          Tagline
        </label>
        <input
          type="text"
          value={form.tagline}
          onChange={(e) => setForm({ ...form, tagline: e.target.value })}
          className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-3 text-sm text-cream focus:border-gold focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
          Address
        </label>
        <input
          type="text"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-3 text-sm text-cream focus:border-gold focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
            Phone 1
          </label>
          <input
            type="text"
            value={form.phone1}
            onChange={(e) => setForm({ ...form, phone1: e.target.value })}
            className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-3 text-sm text-cream focus:border-gold focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
            Phone 2
          </label>
          <input
            type="text"
            value={form.phone2}
            onChange={(e) => setForm({ ...form, phone2: e.target.value })}
            className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-3 text-sm text-cream focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
          Opening Hours Note
        </label>
        <textarea
          rows={2}
          value={form.openingHoursNote}
          onChange={(e) => setForm({ ...form, openingHoursNote: e.target.value })}
          className="w-full resize-none rounded-xl border border-charcoal-border bg-obsidian px-4 py-3 text-sm text-cream focus:border-gold focus:outline-none"
        />
      </div>

      <label className="flex items-center gap-3 text-sm text-cream">
        <input
          type="checkbox"
          checked={form.onlineBookingPreview}
          onChange={(e) =>
            setForm({ ...form, onlineBookingPreview: e.target.checked })
          }
          className="accent-gold"
        />
        Enable online booking (`/book`)
      </label>

      <button
        type="submit"
        className="btn-cta-gold cursor-pointer rounded-full bg-gold px-7 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-light"
      >
        Save Settings
      </button>
    </form>
  );
}
