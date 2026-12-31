"use client";

import { COMBO_OFFERS, type ComboOffer } from "@/data/salonData";
import { ArrowRightIcon, CheckIcon, SparklesIcon } from "./Icons";
import ScrollReveal from "./ScrollReveal";
import SectionHeading from "./SectionHeading";

interface CombosSectionProps {
  combos?: ComboOffer[];
  onSelectCombo: (combo: ComboOffer) => void;
}

export default function CombosSection({
  combos = COMBO_OFFERS,
  onSelectCombo,
}: CombosSectionProps) {
  return (
    <section
      id="combos"
      className="relative overflow-hidden bg-obsidian py-24 sm:py-28 lg:py-32"
    >
      {/* Subtle warm ambient gold accents */}
      <div
        className="pointer-events-none absolute left-1/4 top-0 h-80 w-80 rounded-full bg-gold/8 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-gold/6 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        <ScrollReveal>
          <SectionHeading
            theme="dark"
            eyebrow="Special Combo Offers"
            title="Signature Grooming Packages"
            description="Complete care paired into simple, transparent value combos — designed to help you look fresh and feel confident in one relaxed visit."
          />
        </ScrollReveal>

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2">
          {combos.map((combo, index) => (
            <ScrollReveal key={combo.id} delayMs={index * 100}>
              <article className="elevation-combo group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-gold/40 bg-gradient-to-br from-charcoal via-obsidian-soft to-obsidian p-8 hover:border-gold sm:p-10">
                {/* Delicate top gold accent bar */}
                <div
                  className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-gold-light/80 to-transparent"
                  aria-hidden="true"
                />

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="glass-tinted inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-light">
                      <SparklesIcon className="h-3.5 w-3.5" />
                      {combo.badge}
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.22em] text-sand">
                      {combo.audience}
                    </span>
                  </div>

                  <div className="mt-7 flex flex-wrap items-baseline justify-between gap-4 border-b border-gold/20 pb-6">
                    <h3 className="font-serif text-4xl font-medium text-cream sm:text-[2.75rem]">
                      {combo.title}
                    </h3>
                    <div className="text-right">
                      <span className="block text-[10px] uppercase tracking-[0.24em] text-gold/85">
                        Combo Price
                      </span>
                      <span className="font-serif text-5xl font-semibold text-gold-light">
                        {combo.price}
                      </span>
                    </div>
                  </div>

                  <p className="mt-6 text-sm leading-relaxed text-sand sm:text-base">
                    {combo.description}
                  </p>

                  <div className="mt-7">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
                      Package Includes
                    </p>
                    <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {combo.includes.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-3 rounded-xl border border-gold/18 bg-obsidian/65 px-4 py-3 text-sm font-medium text-cream"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold-light">
                            <CheckIcon className="h-3.5 w-3.5" />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectCombo(combo)}
                  className="btn-cta-gold group/btn mt-9 inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-gold px-7 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-obsidian hover:bg-gold-light"
                >
                  <span>Book Combo</span>
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                </button>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
