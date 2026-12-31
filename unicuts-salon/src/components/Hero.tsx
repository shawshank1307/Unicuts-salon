"use client";

import { SITE_INFO } from "@/data/salonData";
import type { ApiSalonSettings } from "@/lib/apiClient";
import { ArrowRightIcon } from "./Icons";
import SalonImage from "./SalonImage";

interface HeroProps {
  settings?: ApiSalonSettings | null;
  onBookClick: () => void;
}

export default function Hero({ settings = null, onBookClick }: HeroProps) {
  const salonName = settings?.salon_name ?? SITE_INFO.fullName;
  const subtitle = settings?.subtitle ?? SITE_INFO.subtitle;
  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden bg-obsidian pt-28 pb-20 sm:pt-32 sm:pb-24"
    >
      {/* Full-width background image with subtle slow zoom */}
      <div className="animate-slow-zoom absolute inset-0">
        <SalonImage
          src={SITE_INFO.heroImage}
          alt={SITE_INFO.heroImageAlt}
          preload
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-[62%_center] md:object-center"
          fallbackLabel={SITE_INFO.fullName}
        />
      </div>

      {/* Layered dark gradient overlays for crisp readability on mobile and desktop */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-obsidian/80 via-obsidian/62 to-obsidian/92 md:bg-gradient-to-r md:from-obsidian/92 md:via-obsidian/70 md:to-obsidian/35"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/60"
        aria-hidden="true"
      />

      {/* Subtle decorative gold frame hairline (desktop) */}
      <div
        className="pointer-events-none absolute inset-x-8 inset-y-24 hidden rounded-sm border border-gold/15 lg:block"
        aria-hidden="true"
      />

      {/* Hero content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-14">
        <div className="max-w-2xl">
          <div
            className="animate-hero-up mb-5 flex items-center gap-3 sm:mb-6"
            style={{ animationDelay: "80ms" }}
          >
            <span className="h-px w-8 bg-gold sm:w-10" aria-hidden="true" />
            <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold-light sm:text-xs sm:tracking-[0.32em]">
              {salonName} • {subtitle}
            </span>
          </div>

          <h1
            className="animate-hero-up font-serif text-[2.95rem] font-medium leading-[1.06] tracking-tight text-cream sm:text-6xl lg:text-[4.65rem]"
            style={{ animationDelay: "180ms" }}
          >
            Look Fresh,{" "}
            <span className="italic text-gold-light">Feel Confident</span>
          </h1>

          <p
            className="animate-hero-up mt-5 max-w-xl text-base leading-relaxed text-cream/85 sm:mt-6 sm:text-lg"
            style={{ animationDelay: "300ms" }}
          >
            {SITE_INFO.description}
          </p>

          <div
            className="animate-hero-up mt-8 flex flex-col gap-3.5 sm:mt-9 sm:flex-row sm:items-center sm:gap-4"
            style={{ animationDelay: "420ms" }}
          >
            <button
              type="button"
              onClick={onBookClick}
              className="btn-cta-gold group inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-full bg-gold px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-light"
            >
              <span>Book Appointment</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <a
              href="#combos"
              className="glass-chip inline-flex items-center justify-center rounded-full border-cream/35 px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-cream transition-all duration-300 hover:border-gold/70 hover:text-gold-light"
            >
              View Combo Offers
            </a>
          </div>

          {/* Studio summary highlights */}
          <dl
            className="animate-hero-up mt-11 grid max-w-xl grid-cols-1 gap-5 border-t border-gold/25 pt-6 sm:mt-14 sm:grid-cols-3 sm:gap-6 sm:pt-7"
            style={{ animationDelay: "540ms" }}
          >
            {SITE_INFO.highlights.map((item) => (
              <div key={item.label}>
                <dt className="text-[10px] font-medium uppercase tracking-[0.26em] text-gold">
                  {item.label}
                </dt>
                <dd className="mt-1 font-serif text-lg leading-snug text-cream/95">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Scroll indicator */}
      <a
        href="#services"
        aria-label="Scroll to services"
        className="animate-scroll-pulse absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-cream/65 transition-colors hover:text-gold lg:flex"
      >
        <span className="text-[10px] uppercase tracking-[0.3em]">Scroll</span>
        <span className="h-8 w-px bg-gradient-to-b from-gold to-transparent" />
      </a>
    </section>
  );
}
