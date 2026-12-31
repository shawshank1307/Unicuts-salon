"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  COMBO_OFFERS,
  DEMO_REVIEWS,
  GALLERY_ITEMS,
  SERVICES,
  type ComboOffer,
  type GalleryItem,
  type ReviewItem,
  type ServiceItem,
} from "@/data/salonData";
import { fetchPublicCatalog, type ApiSalonSettings } from "@/lib/apiClient";
import CombosSection from "./CombosSection";
import ContactSection from "./ContactSection";
import Footer from "./Footer";
import GallerySection from "./GallerySection";
import Hero from "./Hero";
import LiquidGlassFilter from "./LiquidGlassFilter";
import Navbar from "./Navbar";
import ReviewsSection from "./ReviewsSection";
import ServicesSection from "./ServicesSection";
import WhyChooseUsSection from "./WhyChooseUsSection";

/*
 * Coordinates homepage sections in exact order, syncs live catalog/reviews
 * from FastAPI on mount (with static fallback), and routes booking CTAs to /book.
 */
export default function HomePageClient() {
  const router = useRouter();
  const [settings, setSettings] = useState<ApiSalonSettings | null>(null);
  const [services, setServices] = useState<ServiceItem[]>(SERVICES);
  const [combos, setCombos] = useState<ComboOffer[]>(COMBO_OFFERS);
  const [gallery, setGallery] = useState<GalleryItem[]>(GALLERY_ITEMS);
  const [reviews, setReviews] = useState<ReviewItem[]>(DEMO_REVIEWS);

  useEffect(() => {
    let active = true;
    fetchPublicCatalog()
      .then((catalog) => {
        if (!active) return;
        setSettings(catalog.settings);
        if (catalog.services.length > 0) {
          setServices(
            catalog.services.map((s) => ({
              id: s.id,
              title: s.title,
              category: s.category as ServiceItem["category"],
              priceLabel: s.price_label,
              description: s.description,
              image: s.image,
              imageAlt: s.image_alt || s.title,
              badge: s.badge ?? undefined,
              objectPosition: s.object_position ?? undefined,
            }))
          );
        }
        if (catalog.combos.length > 0) {
          setCombos(
            catalog.combos.map((c) => ({
              id: c.id,
              title: c.title,
              audience: c.audience,
              price: c.price_label,
              badge: c.badge ?? "Special Offer",
              description: c.description,
              includes: c.includes,
            }))
          );
        }
        if (catalog.gallery.length > 0) {
          setGallery(
            catalog.gallery.map((g) => ({
              id: g.id,
              title: g.title,
              category: g.category as GalleryItem["category"],
              caption: g.caption,
              image: g.image,
              imageAlt: g.image_alt || g.title,
              objectPosition: g.object_position ?? undefined,
            }))
          );
        }
        if (catalog.reviews.length > 0) {
          setReviews(
            catalog.reviews.map((r) => ({
              id: r.id,
              name: r.customer_name,
              service: r.service,
              rating: r.rating,
              quote: r.comment,
            }))
          );
        }
      })
      .catch(() => {
        // Keep static fallback if backend is not running.
      });

    return () => {
      active = false;
    };
  }, []);

  const goToBooking = () => {
    router.push("/book");
  };

  const handleSelectService = (service: ServiceItem) => {
    router.push(`/book?type=service&id=${encodeURIComponent(service.id)}`);
  };

  const handleSelectCombo = (combo: ComboOffer) => {
    router.push(`/book?type=combo&id=${encodeURIComponent(combo.id)}`);
  };

  return (
    <>
      <LiquidGlassFilter />
      <Navbar
        onBookClick={(service) =>
          service ? handleSelectService(service) : goToBooking()
        }
      />
      <main>
        <Hero settings={settings} onBookClick={goToBooking} />
        <ServicesSection services={services} onSelectService={handleSelectService} />
        <CombosSection combos={combos} onSelectCombo={handleSelectCombo} />
        <WhyChooseUsSection />
        <GallerySection items={gallery} />
        <ReviewsSection
          reviews={reviews}
          serviceTitles={[...combos.map((c) => c.title), ...services.map((s) => s.title)]}
        />
        <ContactSection settings={settings} onBookClick={goToBooking} />
      </main>
      <Footer settings={settings} />
    </>
  );
}
