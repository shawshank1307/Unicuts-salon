"use client";

import { getBookingItems } from "@/lib/bookingService";
import type { BookingItemOption } from "@/types/booking";
import { CheckIcon, SparklesIcon } from "@/components/Icons";
import SalonImage from "@/components/SalonImage";

interface StepSelectServiceProps {
  selectedItem: BookingItemOption | null;
  combos?: BookingItemOption[];
  services?: BookingItemOption[];
  error?: string;
  onSelect: (item: BookingItemOption) => void;
}

export default function StepSelectService({
  selectedItem,
  combos: combosProp,
  services: servicesProp,
  error,
  onSelect,
}: StepSelectServiceProps) {
  const fallback = getBookingItems();
  const combos = combosProp ?? fallback.combos;
  const services = servicesProp ?? fallback.services;

  const isSelected = (item: BookingItemOption) =>
    selectedItem?.kind === item.kind && selectedItem?.id === item.id;

  return (
    <div className="space-y-10">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">
          Step 1 of 6
        </p>
        <h2 className="mt-2 font-serif text-3xl text-cream sm:text-4xl">
          Choose a Combo or Service
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-sand">
          Select one Special Combo Offer with confirmed pricing or an individual
          salon service. Individual service rates are shared on call.
        </p>
      </div>

      {/* Special Combo Offers */}
      <div>
        <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
          <SparklesIcon className="h-4 w-4" />
          <span>Special Combo Offers</span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {combos.map((combo) => {
            const active = isSelected(combo);
            return (
              <button
                key={combo.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelect(combo)}
                className={`group relative flex h-full cursor-pointer flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-250 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  active
                    ? "glass-tinted border-gold bg-gold/12 shadow-[var(--shadow-gold-hover)]"
                    : "border-gold/30 bg-charcoal/80 shadow-[var(--shadow-soft)] hover:border-gold/70 hover:bg-charcoal hover:shadow-[var(--shadow-gold)]"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
                        {combo.badge ?? combo.categoryLabel}
                      </span>
                      <h3 className="mt-1 font-serif text-3xl text-cream">
                        {combo.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-serif text-3xl font-semibold text-gold-light">
                        {combo.priceLabel}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${
                          active
                            ? "border-gold bg-gold text-obsidian"
                            : "border-gold/40 bg-transparent text-transparent"
                        }`}
                      >
                        <CheckIcon className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>

                  {combo.includes && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {combo.includes.map((inc) => (
                        <span
                          key={inc}
                          className="rounded-full border border-gold/25 bg-obsidian/70 px-3 py-1 text-xs text-cream/90"
                        >
                          {inc}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <p className="mt-4 text-xs leading-relaxed text-sand">
                  {combo.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Individual Services with Existing Salon Photography */}
      <div>
        <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-sand">
          Individual Services
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {services.map((service) => {
            const active = isSelected(service);
            return (
              <button
                key={service.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelect(service)}
                className={`group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border text-left transition-all duration-250 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:flex-row ${
                  active
                    ? "glass-tinted border-gold bg-gold/10 shadow-[var(--shadow-gold-hover)]"
                    : "border-charcoal-border bg-obsidian-soft shadow-[var(--shadow-soft)] hover:border-gold/55 hover:bg-charcoal/70 hover:shadow-[var(--shadow-card)]"
                }`}
              >
                {/* Existing service thumbnail */}
                {service.image && (
                  <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-charcoal sm:aspect-auto sm:w-32">
                    <SalonImage
                      src={service.image}
                      alt={service.imageAlt ?? service.title}
                      sizes="(max-width: 640px) 100vw, 128px"
                      className={`object-cover ${service.objectPosition ?? "object-center"} transition-transform duration-500 group-hover:scale-105`}
                      fallbackLabel={service.title}
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-obsidian/55 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-obsidian/35"
                      aria-hidden="true"
                    />
                  </div>
                )}

                <div className="flex min-w-0 flex-1 items-start justify-between gap-3 p-4 sm:p-5">
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-gold/90">
                      {service.categoryLabel}
                    </span>
                    <p className="mt-1 font-serif text-2xl leading-tight text-cream">
                      {service.title}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-sand">
                      {service.description}
                    </p>
                    <span className="mt-3 inline-block rounded-full border border-cream/15 bg-obsidian px-3 py-1 text-[11px] font-medium text-gold-light">
                      {service.priceLabel}
                    </span>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      active
                        ? "border-gold bg-gold text-obsidian"
                        : "border-charcoal-border bg-transparent text-transparent"
                    }`}
                  >
                    <CheckIcon className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-3 text-xs text-red-200"
        >
          {error}
        </p>
      )}
    </div>
  );
}
