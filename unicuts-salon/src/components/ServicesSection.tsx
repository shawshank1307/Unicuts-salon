"use client";

import { useState } from "react";
import {
  SERVICES,
  SERVICE_CATEGORIES,
  type ServiceCategory,
  type ServiceItem,
} from "@/data/salonData";
import { ArrowRightIcon } from "./Icons";
import SalonImage from "./SalonImage";
import ScrollReveal from "./ScrollReveal";
import SectionHeading from "./SectionHeading";

interface ServicesSectionProps {
  services?: ServiceItem[];
  onSelectService: (service: ServiceItem) => void;
}

export default function ServicesSection({
  services = SERVICES,
  onSelectService,
}: ServicesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>("All");

  const filteredServices =
    activeCategory === "All"
      ? services
      : services.filter((service) => service.category === activeCategory);

  return (
    <section
      id="services"
      className="theme-light relative bg-cream py-24 text-ink sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <ScrollReveal>
          <SectionHeading
            theme="light"
            eyebrow="Salon Services"
            title="Hair, Skin & Complete Grooming"
            description="Explore our full menu of everyday essentials and restorative care. Reach out to us directly for current pricing and recommendations."
          />
        </ScrollReveal>

        {/* Category Filter Tabs (Tiered Light Frosted Glass chips on cream) */}
        <ScrollReveal delayMs={100}>
          <div
            role="tablist"
            aria-label="Filter salon services by category"
            className="glass-theme-light mt-10 flex flex-wrap items-center justify-center gap-2.5"
          >
            {SERVICE_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`cursor-pointer rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-all duration-300 ${
                    isActive
                      ? "bg-obsidian text-gold shadow-md shadow-obsidian/15"
                      : "glass-chip text-ink-muted hover:border-gold-dark hover:text-ink"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Service Cards Grid — 7th card spans smoothly on desktop "All" view to avoid an orphan slot */}
        <div
          key={activeCategory}
          className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredServices.map((service, index) => {
            const isFeaturedWide =
              activeCategory === "All" &&
              filteredServices.length === 7 &&
              index === 6;

            return (
              <article
                key={service.id}
                style={{ animationDelay: `${index * 55}ms` }}
                className={`animate-hero-up elevation-card group flex h-full overflow-hidden rounded-2xl border border-cream-border bg-white hover:border-gold/75 ${
                  isFeaturedWide
                    ? "flex-col md:col-span-2 lg:col-span-3 lg:flex-row"
                    : "flex-col"
                }`}
              >
                {/* Consistent Image container */}
                <div
                  className={`relative shrink-0 overflow-hidden bg-charcoal ${
                    isFeaturedWide
                      ? "aspect-[4/3] w-full lg:aspect-auto lg:min-h-[300px] lg:w-1/2"
                      : "aspect-[4/3] w-full"
                  }`}
                >
                  <SalonImage
                    src={service.image}
                    alt={service.imageAlt}
                    sizes={
                      isFeaturedWide
                        ? "(max-width: 1024px) 100vw, 50vw"
                        : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    }
                    className={`object-cover ${service.objectPosition ?? "object-center"} transition-transform duration-700 ease-out group-hover:scale-106`}
                    fallbackLabel={service.title}
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-obsidian/55 via-obsidian/5 to-transparent"
                    aria-hidden="true"
                  />

                  {service.badge && (
                    <span className="glass-chip absolute left-4 top-4 rounded-full border-gold/45 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-light">
                      {service.badge}
                    </span>
                  )}

                  <span className="absolute bottom-4 right-4 rounded-full bg-cream/95 px-3.5 py-1 text-xs font-semibold text-obsidian shadow-sm">
                    {service.priceLabel}
                  </span>
                </div>

                {/* Card content */}
                <div
                  className={`flex flex-1 flex-col p-6 sm:p-7 ${
                    isFeaturedWide ? "lg:justify-center lg:p-10" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.2em] text-gold-dark">
                    <span>{service.category}</span>
                    {isFeaturedWide && (
                      <span className="text-ink-muted">{service.priceLabel}</span>
                    )}
                  </div>

                  <h3 className="mt-3 font-serif text-3xl font-medium text-ink transition-colors duration-300 group-hover:text-gold-dark">
                    {service.title}
                  </h3>

                  <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-muted sm:text-[0.95rem]">
                    {service.description}
                  </p>

                  <div className="mt-6 border-t border-cream-border pt-5">
                    <button
                      type="button"
                      onClick={() => onSelectService(service)}
                      className="group/btn inline-flex w-full cursor-pointer items-center justify-between text-xs font-semibold uppercase tracking-[0.2em] text-obsidian transition-colors duration-300 hover:text-gold-dark"
                    >
                      <span>Book / Enquire</span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-cream-border transition-all duration-300 group-hover/btn:border-gold-dark group-hover/btn:bg-obsidian group-hover/btn:text-gold">
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-10 text-center text-xs text-ink-muted">
          Individual service rates are shared on request — please call us or check our Special Combo Offers below for confirmed combo pricing.
        </p>
      </div>
    </section>
  );
}
