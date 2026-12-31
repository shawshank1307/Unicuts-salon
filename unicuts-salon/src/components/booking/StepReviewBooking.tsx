"use client";

import {
  formatReadableDate,
  getStylistDisplayName,
  normalizeIndianMobile,
} from "@/lib/bookingService";
import type {
  BookingDraft,
  BookingStepNumber,
  StylistProfile,
  TimeSlot,
} from "@/types/booking";

interface StepReviewBookingProps {
  draft: BookingDraft;
  timeSlots: TimeSlot[];
  stylists?: StylistProfile[];
  submitError?: string;
  onEditStep: (step: BookingStepNumber) => void;
}

export default function StepReviewBooking({
  draft,
  timeSlots,
  stylists,
  submitError,
  onEditStep,
}: StepReviewBookingProps) {
  const chosenSlot = timeSlots.find((s) => s.id === draft.timeSlotId);
  const digits = normalizeIndianMobile(draft.customer.mobile);
  const formattedMobile =
    digits.length === 10
      ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`
      : draft.customer.mobile;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">
          Step 5 of 6
        </p>
        <h2 className="mt-2 font-serif text-3xl text-cream sm:text-4xl">
          Review Your Booking
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-sand">
          Double-check every detail before generating your booking preview. You
          can jump back to edit any section.
        </p>
      </div>

      <div className="divide-y divide-gold/15 rounded-2xl border border-gold/30 bg-obsidian-soft shadow-[var(--shadow-card)]">
        {/* Service / Combo */}
        <div className="flex flex-wrap items-start justify-between gap-4 p-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
              Selected {draft.selectedItem?.kind === "combo" ? "Combo Offer" : "Service"}
            </p>
            <p className="mt-1 font-serif text-2xl text-cream">
              {draft.selectedItem?.title ?? "—"}
            </p>
            <p className="mt-1 text-sm font-medium text-gold-light">
              {draft.selectedItem?.priceLabel ?? "—"}
            </p>
            {draft.selectedItem?.includes && (
              <p className="mt-1.5 text-xs text-sand">
                Includes: {draft.selectedItem.includes.join(", ")}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onEditStep(1)}
            className="glass-chip cursor-pointer rounded-full border-gold/35 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light transition-colors hover:border-gold hover:text-cream"
          >
            Edit
          </button>
        </div>

        {/* Stylist */}
        <div className="flex flex-wrap items-start justify-between gap-4 p-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
              Preferred Stylist
            </p>
            <p className="mt-1 font-serif text-2xl text-cream">
              {getStylistDisplayName(draft.stylistId, stylists)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onEditStep(2)}
            className="glass-chip cursor-pointer rounded-full border-gold/35 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light transition-colors hover:border-gold hover:text-cream"
          >
            Edit
          </button>
        </div>

        {/* Date & Time */}
        <div className="flex flex-wrap items-start justify-between gap-4 p-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
              Date &amp; Time
            </p>
            <p className="mt-1 font-serif text-2xl text-cream">
              {formatReadableDate(draft.date) || "—"}
            </p>
            <p className="mt-1 text-sm text-gold-light">
              {chosenSlot?.time ?? "—"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onEditStep(3)}
            className="glass-chip cursor-pointer rounded-full border-gold/35 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light transition-colors hover:border-gold hover:text-cream"
          >
            Edit
          </button>
        </div>

        {/* Customer Details */}
        <div className="flex flex-wrap items-start justify-between gap-4 p-6">
          <div className="space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
              Customer Details
            </p>
            <p className="font-serif text-2xl text-cream">
              {draft.customer.fullName || "—"}
            </p>
            <p className="text-sm text-cream/90">{formattedMobile || "—"}</p>
            {draft.customer.email.trim() && (
              <p className="text-xs text-sand">{draft.customer.email.trim()}</p>
            )}
            {draft.customer.notes.trim() && (
              <p className="pt-1 text-xs italic text-sand">
                &ldquo;{draft.customer.notes.trim()}&rdquo;
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onEditStep(4)}
            className="glass-chip cursor-pointer rounded-full border-gold/35 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light transition-colors hover:border-gold hover:text-cream"
          >
            Edit
          </button>
        </div>
      </div>

      {submitError && (
        <p
          role="alert"
          className="rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-3 text-xs text-red-200"
        >
          {submitError}
        </p>
      )}

      <p className="text-center text-xs text-sand">
        Clicking &ldquo;Confirm Booking&rdquo; submits your appointment request
        to Unicuts Salon and generates a booking reference code.
      </p>
    </div>
  );
}
