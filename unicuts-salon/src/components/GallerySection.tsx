"use client";

import { useEffect, useState } from "react";
import {
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
  type GalleryCategory,
  type GalleryItem,
} from "@/data/salonData";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  ExpandIcon,
} from "./Icons";
import SalonImage from "./SalonImage";
import ScrollReveal from "./ScrollReveal";
import SectionHeading from "./SectionHeading";

interface GallerySectionProps {
  items?: GalleryItem[];
}

export default function GallerySection({
  items = GALLERY_ITEMS,
}: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visibleItems: GalleryItem[] =
    activeCategory === "All"
      ? items
      : items.filter((item) => item.category === activeCategory);

  const activeItem =
    lightboxIndex !== null ? visibleItems[lightboxIndex] ?? null : null;

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxIndex(null);
      } else if (event.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleItems.length
        );
      } else if (event.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [lightboxIndex, visibleItems.length]);

  const handleCategoryChange = (category: GalleryCategory) => {
    setActiveCategory(category);
    setLightboxIndex(null);
  };

  return (
    <section
      id="gallery"
      className="bg-obsidian py-24 text-cream sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <ScrollReveal>
          <SectionHeading
            theme="dark"
            eyebrow="Gallery"
            title="Inside Unicuts Salon"
            description="Sample showcase imagery reflecting our black, gold, and cream aesthetic across hair, grooming, and skincare."
          />
        </ScrollReveal>

        {/* Filter buttons */}
        <ScrollReveal delayMs={100}>
          <div
            role="tablist"
            aria-label="Filter gallery images by category"
            className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
          >
            {GALLERY_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleCategoryChange(category)}
                  className={`cursor-pointer rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-all duration-300 ${
                    isActive
                      ? "bg-gold text-obsidian shadow-md"
                      : "glass-chip text-cream/85 hover:border-gold/60 hover:text-gold-light"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Editorial responsive grid */}
        <div
          key={activeCategory}
          className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visibleItems.map((item, index) => (
            <button
              key={item.id}
              type="button"
              style={{ animationDelay: `${index * 60}ms` }}
              onClick={() => setLightboxIndex(index)}
              aria-label={`View ${item.title} in fullscreen`}
              className="animate-hero-up elevation-card group relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-2xl border border-charcoal-border bg-charcoal text-left hover:border-gold/55 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <SalonImage
                src={item.image}
                alt={item.imageAlt}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className={`object-cover ${item.objectPosition ?? "object-center"} transition-transform duration-700 group-hover:scale-105`}
                fallbackLabel={item.title}
              />

              {/* Hover overlay */}
              <div
                className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/25 to-transparent opacity-85 transition-opacity duration-400 group-hover:opacity-95"
                aria-hidden="true"
              />

              <span className="glass-chip absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border-gold/40 text-gold-light opacity-0 transition-all duration-300 group-hover:opacity-100">
                <ExpandIcon className="h-4 w-4" />
              </span>

              <div className="absolute inset-x-0 bottom-0 p-6">
                <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-light">
                  {item.category}
                </span>
                <h3 className="mt-1 font-serif text-2xl font-medium text-cream">
                  {item.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-cream/80 transition-all duration-300 sm:max-h-0 sm:overflow-hidden sm:opacity-0 sm:group-hover:max-h-16 sm:group-hover:opacity-100">
                  {item.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/92 p-4 backdrop-blur-md sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="elevation-modal relative w-full max-w-4xl overflow-hidden rounded-2xl border border-gold/30 bg-obsidian-soft"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close gallery preview"
              onClick={() => setLightboxIndex(null)}
              className="glass-chip absolute right-4 top-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-gold/40 text-cream transition-colors hover:border-gold hover:text-gold"
            >
              <CloseIcon className="h-5 w-5" />
            </button>

            <div className="relative aspect-[16/10] w-full bg-obsidian">
              <SalonImage
                src={activeItem.image}
                alt={activeItem.imageAlt}
                sizes="(max-width: 1024px) 100vw, 900px"
                className="object-contain"
                fallbackLabel={activeItem.title}
              />

              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + visibleItems.length) %
                          visibleItems.length
                      )
                    }
                    className="glass-chip absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-gold/35 text-cream transition-colors hover:border-gold hover:text-gold"
                  >
                    <ChevronLeftIcon className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % visibleItems.length)
                    }
                    className="glass-chip absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-gold/35 text-cream transition-colors hover:border-gold hover:text-gold"
                  >
                    <ChevronRightIcon className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-col justify-between gap-2 border-t border-gold/20 p-6 sm:flex-row sm:items-center">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
                  {activeItem.category}
                </span>
                <h3 className="mt-1 font-serif text-2xl text-cream">
                  {activeItem.title}
                </h3>
                <p className="mt-1 text-sm text-sand">{activeItem.caption}</p>
              </div>
              <span className="shrink-0 text-xs uppercase tracking-[0.2em] text-gold/80">
                {lightboxIndex + 1} / {visibleItems.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
