"use client";

import { CONTACT_INFO, SITE_INFO } from "@/data/salonData";
import type { ApiSalonSettings } from "@/lib/apiClient";
import { ArrowRightIcon, ClockIcon, MapPinIcon, PhoneIcon } from "./Icons";
import ScrollReveal from "./ScrollReveal";
import SectionHeading from "./SectionHeading";

interface ContactSectionProps {
  settings?: ApiSalonSettings | null;
  onBookClick: () => void;
}

function toTelHref(display: string): string {
  const cleaned = display.replace(/[^\d+]/g, "");
  return `tel:${cleaned}`;
}

export default function ContactSection({
  settings = null,
  onBookClick,
}: ContactSectionProps) {
  const salonName = settings?.salon_name ?? SITE_INFO.fullName;
  const address = settings?.address ?? CONTACT_INFO.address;
  const hoursNote = settings?.opening_hours_note ?? CONTACT_INFO.hoursNote;
  const phones = settings
    ? [
        { label: "Phone 1", display: settings.phone_1, href: toTelHref(settings.phone_1) },
        { label: "Phone 2", display: settings.phone_2, href: toTelHref(settings.phone_2) },
      ]
    : CONTACT_INFO.phones;
  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-obsidian py-24 text-cream sm:py-28 lg:py-32"
    >
      <div
        className="pointer-events-none absolute right-0 top-12 h-80 w-80 rounded-full bg-gold/6 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <ScrollReveal>
          <SectionHeading
            theme="dark"
            eyebrow="Contact"
            title="Visit or Call Unicuts Salon"
            description="Reach out directly to book your grooming session, ask about individual service pricing, or confirm today's slot availability."
          />
        </ScrollReveal>

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Verified Address & Call Card */}
          <ScrollReveal className="lg:col-span-6">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-charcoal-border bg-obsidian-soft p-8 shadow-[var(--shadow-card)] sm:p-10">
              <div className="space-y-8">
                {/* Address */}
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold-light">
                    <MapPinIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                      Address
                    </h3>
                    <p className="mt-2 font-serif text-2xl leading-snug text-cream">
                      {address}
                    </p>
                  </div>
                </div>

                {/* Clickable Phone Numbers */}
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold-light">
                    <PhoneIcon className="h-5 w-5" />
                  </span>
                  <div className="w-full">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                      Call Us
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {phones.map((phone) => (
                        <a
                          key={phone.href}
                          href={phone.href}
                          className="group flex flex-col rounded-xl border border-gold/30 bg-obsidian px-4 py-3.5 transition-all duration-300 hover:border-gold hover:bg-gold/10"
                        >
                          <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-sand">
                            {phone.label}
                          </span>
                          <span className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-cream group-hover:text-gold-light">
                            <PhoneIcon className="h-3.5 w-3.5 text-gold" />
                            {phone.display}
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Hours Note (no invented hours) */}
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold-light">
                    <ClockIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                      Opening Hours
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-sand">
                      {hoursNote}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-9 flex flex-col gap-3 border-t border-gold/15 pt-7 sm:flex-row">
                <a
                  href={phones[0].href}
                  className="btn-cta-gold inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gold px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-light"
                >
                  <PhoneIcon className="h-4 w-4" />
                  <span>Call Now</span>
                </a>
                <button
                  type="button"
                  onClick={onBookClick}
                  className="group inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-gold/45 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-light transition-colors duration-300 hover:border-gold hover:bg-gold/10"
                >
                  <span>Book Appointment</span>
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </ScrollReveal>

          {/* Honest Location / Directions Card (no invented map coordinates) */}
          <ScrollReveal delayMs={100} className="lg:col-span-6">
            <div className="relative flex h-full min-h-[360px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-gold/30 bg-gradient-to-br from-charcoal via-obsidian-soft to-obsidian p-8 text-center shadow-[var(--shadow-card)] sm:p-12">
              <div
                className="pointer-events-none absolute inset-0 opacity-15"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #c9a45c 1px, transparent 1px), linear-gradient(to bottom, #c9a45c 1px, transparent 1px)",
                  backgroundSize: "52px 52px",
                }}
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(201,164,92,0.16)_0%,rgba(11,10,9,0.9)_68%)]"
                aria-hidden="true"
              />

              <div className="relative z-10 flex max-w-md flex-col items-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/55 bg-obsidian/80 text-gold-light">
                  <MapPinIcon className="h-7 w-7" />
                </span>
                <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">
                  Neighbourhood Location
                </p>
                <h3 className="mt-2 font-serif text-3xl text-cream sm:text-4xl">
                  {salonName}
                </h3>
                <p className="mt-2 text-base font-medium text-cream/90">
                  {address}
                </p>
                <p className="mt-4 text-xs leading-relaxed text-sand">
                  {CONTACT_INFO.locationNote}
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  {phones.map((phone) => (
                    <a
                      key={phone.href}
                      href={phone.href}
                      className="glass-chip inline-flex items-center gap-2 rounded-full border-gold/35 px-4 py-2 text-xs font-medium text-gold-light transition-colors hover:border-gold hover:text-cream"
                    >
                      <PhoneIcon className="h-3.5 w-3.5" />
                      <span>{phone.display}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
