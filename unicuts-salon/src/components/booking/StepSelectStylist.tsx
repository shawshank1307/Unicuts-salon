"use client";

import { NO_PREFERENCE_STYLIST_ID } from "@/data/salonData";
import { getDemoStylists } from "@/lib/bookingService";
import type { StylistProfile } from "@/types/booking";
import { CheckIcon, SparklesIcon } from "@/components/Icons";
import SalonImage from "@/components/SalonImage";

interface StepSelectStylistProps {
  selectedStylistId: string;
  stylists?: StylistProfile[];
  onSelect: (stylistId: string) => void;
}

export default function StepSelectStylist({
  selectedStylistId,
  stylists: stylistsProp,
  onSelect,
}: StepSelectStylistProps) {
  const stylists = stylistsProp ?? getDemoStylists();
  const isNoPreference = selectedStylistId === NO_PREFERENCE_STYLIST_ID;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">
          Step 2 of 6
        </p>
        <h2 className="mt-2 font-serif text-3xl text-cream sm:text-4xl">
          Choose Your Preferred Stylist
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-sand">
          Pick a stylist below or choose{" "}
          <span className="text-cream">No Preference</span> for the first
          available specialist.
        </p>
      </div>

      {/* Conditional notice only if sample stylist placeholders are active */}
      {stylists.some((s) => s.isDemo) && (
        <div className="rounded-xl border border-gold/25 bg-gold/8 px-4 py-3 text-xs text-gold-light">
          <strong>Stylist Roster:</strong> Sample stylist profiles are active
          until salon staff are customized in Admin.
        </div>
      )}

      {/* No Preference Option */}
      <button
        type="button"
        aria-pressed={isNoPreference}
        onClick={() => onSelect(NO_PREFERENCE_STYLIST_ID)}
        className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border p-5 text-left transition-all duration-250 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:p-6 ${
          isNoPreference
            ? "glass-tinted border-gold bg-gold/12 shadow-[var(--shadow-gold)]"
            : "border-charcoal-border bg-obsidian-soft shadow-[var(--shadow-soft)] hover:border-gold/55 hover:shadow-[var(--shadow-card)]"
        }`}
      >
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/45 bg-obsidian text-gold-light">
            <SparklesIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="font-serif text-2xl text-cream">No Preference</p>
            <p className="mt-0.5 text-xs text-sand">
              Assign the first available grooming specialist for your slot.
            </p>
          </div>
        </div>
        <span
          aria-hidden="true"
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
            isNoPreference
              ? "border-gold bg-gold text-obsidian"
              : "border-charcoal-border bg-transparent text-transparent"
          }`}
        >
          <CheckIcon className="h-3.5 w-3.5" />
        </span>
      </button>

      {/* Demo Stylist Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {stylists.map((stylist) => {
          const active = selectedStylistId === stylist.id;
          return (
            <button
              key={stylist.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(stylist.id)}
              className={`group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border text-left transition-all duration-250 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                active
                  ? "border-gold bg-gold/10 shadow-[var(--shadow-gold)]"
                  : "border-charcoal-border bg-obsidian-soft shadow-[var(--shadow-soft)] hover:border-gold/55 hover:shadow-[var(--shadow-card)]"
              }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-charcoal sm:aspect-[3/4]">
                <SalonImage
                  src={stylist.image}
                  alt={stylist.imageAlt}
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  fallbackLabel={stylist.name}
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent"
                  aria-hidden="true"
                />
                {stylist.isDemo && (
                  <span className="glass-chip absolute left-3 top-3 rounded-full border-gold/40 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-gold-light">
                    Sample Profile
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className={`absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${
                    active
                      ? "border-gold bg-gold text-obsidian"
                      : "border-cream/35 bg-obsidian/60 text-transparent"
                  }`}
                >
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-serif text-2xl text-cream">
                  {stylist.name}
                </h3>
                <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-gold">
                  {stylist.experience}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-sand">
                  {stylist.specialization}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
