"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CONTACT_INFO, SITE_INFO } from "@/data/salonData";
import { useBookingFlow } from "@/hooks/useBookingFlow";
import { ApiError, lookupBookingStatus, type ApiBooking } from "@/lib/apiClient";
import { formatReadableDate } from "@/lib/bookingService";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  CloseIcon,
  PhoneIcon,
  ScissorsIcon,
  SearchIcon,
} from "@/components/Icons";
import LiquidGlassFilter from "@/components/LiquidGlassFilter";
import BookingProgress from "./BookingProgress";
import StepConfirmation from "./StepConfirmation";
import StepCustomerDetails from "./StepCustomerDetails";
import StepDateTime from "./StepDateTime";
import StepReviewBooking from "./StepReviewBooking";
import StepSelectService from "./StepSelectService";
import StepSelectStylist from "./StepSelectStylist";

export default function BookingFlowClient() {
  const searchParams = useSearchParams();
  const initialKind = searchParams.get("type");
  const initialId = searchParams.get("id");

  const {
    step,
    draft,
    errors,
    combos,
    services,
    stylists,
    settings,
    timeSlots,
    isLoadingSlots,
    confirmation,
    isSubmitting,
    selectItem,
    selectStylist,
    selectDate,
    selectTimeSlot,
    updateCustomer,
    nextStep,
    prevStep,
    goToStep,
    confirmPreview,
    resetBooking,
  } = useBookingFlow({ initialKind, initialId });

  const [lookupOpen, setLookupOpen] = useState(false);
  const [lookupCode, setLookupCode] = useState("");
  const [lookupMobile, setLookupMobile] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<ApiBooking | null>(null);

  const primaryPhone = settings
    ? { display: settings.phone_1, href: `tel:${settings.phone_1.replace(/[^\d+]/g, "")}` }
    : CONTACT_INFO.phones[0];
  const salonName = settings?.salon_name ?? SITE_INFO.fullName;
  const salonSubtitle = settings?.subtitle ?? SITE_INFO.subtitle;
  const bookingPaused = settings?.online_booking_enabled === false;

  const handleContinue = () => {
    if (step === 5) {
      void confirmPreview();
    } else {
      nextStep();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    prevStep();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLookupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupResult(null);
    setLookupLoading(true);
    try {
      const booking = await lookupBookingStatus(lookupCode, lookupMobile);
      setLookupResult(booking);
    } catch (err) {
      setLookupError(
        err instanceof ApiError
          ? err.message
          : "Could not look up booking right now."
      );
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian text-cream">
      <LiquidGlassFilter />

      {/* Minimal luxury header */}
      <header className="sticky top-0 z-40">
        <div
          aria-hidden="true"
          className="glass-nav-scrolled pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="nimbus-nav__refract opacity-50" />
        </div>
        <div className="relative z-10 mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            className="group flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/55 bg-obsidian-soft/80 text-gold transition-colors group-hover:bg-gold group-hover:text-obsidian">
              <ScissorsIcon className="h-4 w-4" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-serif text-2xl font-semibold tracking-wide text-cream">
                {SITE_INFO.brandName}
              </span>
              <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.32em] text-gold">
                {SITE_INFO.brandSuffix}
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setLookupOpen(true);
                setLookupError(null);
              }}
              className="glass-chip inline-flex cursor-pointer items-center gap-1.5 rounded-full border-charcoal-border px-3.5 py-2 text-xs font-medium text-cream transition-colors hover:border-gold hover:text-gold-light"
            >
              <SearchIcon className="h-3.5 w-3.5 text-gold" />
              <span className="hidden sm:inline">Track Booking</span>
            </button>

            <a
              href={primaryPhone.href}
              className="glass-chip inline-flex items-center gap-2 rounded-full border-gold/35 px-4 py-2 text-xs font-medium text-gold-light transition-colors hover:border-gold hover:text-cream"
            >
              <PhoneIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{primaryPhone.display}</span>
              <span className="sm:hidden">Call</span>
            </a>

            <Link
              href="/"
              className="text-xs font-medium uppercase tracking-[0.18em] text-sand transition-colors hover:text-gold-light"
            >
              ← Home
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        {/* Page Heading */}
        <div className="mb-10 text-center">
          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">
            <span>{salonName}</span>
            <span className="hidden sm:inline" aria-hidden="true">•</span>
            <span>{salonSubtitle}</span>
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-cream sm:text-5xl">
            Book an Appointment
          </h1>
        </div>

        {bookingPaused && (
          <div
            role="status"
            className="mb-8 rounded-2xl border border-amber-400/35 bg-amber-500/10 px-6 py-4 text-center text-sm text-amber-200"
          >
            Online booking is currently paused. Please call us directly at{" "}
            <a href={primaryPhone.href} className="font-semibold underline">
              {primaryPhone.display}
            </a>{" "}
            to schedule your visit.
          </div>
        )}

        {/* Progress Indicator */}
        <div className="mb-10">
          <BookingProgress currentStep={step} onStepClick={goToStep} />
        </div>

        {/* Active Step Content */}
        <div
          key={step}
          className="animate-dropdown-reveal rounded-3xl border border-charcoal-border bg-gradient-to-b from-obsidian-soft to-obsidian p-6 shadow-[var(--shadow-elevated)] sm:p-10"
        >
          {step === 1 && (
            <StepSelectService
              selectedItem={draft.selectedItem}
              combos={combos}
              services={services}
              error={errors.service}
              onSelect={selectItem}
            />
          )}

          {step === 2 && (
            <StepSelectStylist
              selectedStylistId={draft.stylistId}
              stylists={stylists}
              onSelect={selectStylist}
            />
          )}

          {step === 3 && (
            <StepDateTime
              selectedDate={draft.date}
              selectedTimeSlotId={draft.timeSlotId}
              timeSlots={timeSlots}
              isLoadingSlots={isLoadingSlots}
              error={errors.dateTime}
              onSelectDate={selectDate}
              onSelectTimeSlot={selectTimeSlot}
            />
          )}

          {step === 4 && (
            <StepCustomerDetails
              customer={draft.customer}
              errors={errors}
              onChange={updateCustomer}
            />
          )}

          {step === 5 && (
            <StepReviewBooking
              draft={draft}
              timeSlots={timeSlots}
              stylists={stylists}
              submitError={errors.submit}
              onEditStep={goToStep}
            />
          )}

          {step === 6 && confirmation && (
            <StepConfirmation
              confirmation={confirmation}
              settings={settings}
              onStartOver={resetBooking}
            />
          )}

          {/* Bottom Step Navigation Bar */}
          {step < 6 && (
            <div className="mt-10 flex flex-col-reverse gap-3 border-t border-gold/15 pt-7 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handleBack}
                disabled={step === 1}
                className="glass-chip inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-charcoal-border px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-cream transition-colors hover:border-gold/55 hover:text-gold-light disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeftIcon className="h-4 w-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                disabled={isSubmitting || (step === 5 && bookingPaused)}
                onClick={handleContinue}
                className="btn-cta-gold group inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-full bg-gold px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-light disabled:opacity-60"
              >
                <span>
                  {step === 5
                    ? isSubmitting
                      ? "Submitting Booking..."
                      : "Confirm Booking"
                    : "Continue"}
                </span>
                <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Booking Status Lookup Modal */}
      {lookupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Track your booking"
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4 backdrop-blur-sm"
          onClick={() => setLookupOpen(false)}
        >
          <div
            className="glass-panel elevation-modal relative w-full max-w-md rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLookupOpen(false)}
              aria-label="Close booking lookup"
              className="glass-chip absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-cream hover:text-gold"
            >
              <CloseIcon className="h-4 w-4" />
            </button>

            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
              Appointment Status
            </p>
            <h2 className="mt-1 font-serif text-3xl text-cream">Track Your Booking</h2>

            <form onSubmit={handleLookupSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                  Reference Code *
                </label>
                <input
                  type="text"
                  required
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                  placeholder="e.g. UC-1041"
                  className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm uppercase text-cream placeholder:normal-case placeholder:text-sand/50 focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={lookupMobile}
                  onChange={(e) => setLookupMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream placeholder:text-sand/50 focus:border-gold focus:outline-none"
                />
              </div>

              {lookupError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-2.5 text-xs text-red-200"
                >
                  {lookupError}
                </p>
              )}

              <button
                type="submit"
                disabled={lookupLoading}
                className="btn-cta-gold w-full cursor-pointer rounded-full bg-gold px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-light disabled:opacity-60"
              >
                {lookupLoading ? "Checking..." : "Check Status"}
              </button>
            </form>

            {lookupResult && (
              <div className="mt-5 rounded-xl border border-gold/35 bg-obsidian-soft p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold text-gold-light">
                    {lookupResult.reference_code}
                  </span>
                  <span className="rounded-full border border-gold/40 bg-gold/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-light">
                    {lookupResult.status}
                  </span>
                </div>
                <p className="mt-2 font-medium text-cream">{lookupResult.item_title}</p>
                <p className="mt-1 text-sand">
                  {formatReadableDate(lookupResult.appointment_date)} • {lookupResult.time_label}
                </p>
                <p className="mt-1 text-sand">Stylist: {lookupResult.stylist_name}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
