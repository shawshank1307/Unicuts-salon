"use client";

import { useState, type FormEvent } from "react";
import { DEMO_REVIEWS, SERVICES, type ReviewItem } from "@/data/salonData";
import { ApiError, submitPublicReview } from "@/lib/apiClient";
import { StarIcon } from "./Icons";
import ScrollReveal from "./ScrollReveal";
import SectionHeading from "./SectionHeading";

interface ReviewsSectionProps {
  reviews?: ReviewItem[];
  serviceTitles?: string[];
}

export default function ReviewsSection({
  reviews = DEMO_REVIEWS,
  serviceTitles,
}: ReviewsSectionProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [service, setService] = useState(
    serviceTitles?.[0] ?? SERVICES[0]?.title ?? "Haircut & Styling"
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const options = serviceTitles && serviceTitles.length > 0
    ? serviceTitles
    : SERVICES.map((s) => s.title);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      await submitPublicReview({
        customer_name: customerName.trim(),
        service,
        rating,
        comment: comment.trim(),
      });
      setCustomerName("");
      setComment("");
      setRating(5);
      setFormOpen(false);
      setFeedback({
        type: "ok",
        text: "Thank you! Your review has been submitted and will appear once approved.",
      });
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Could not submit your review right now. Please try again.";
      setFeedback({ type: "err", text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="reviews"
      className="theme-light bg-cream py-24 text-ink sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <ScrollReveal>
          <SectionHeading
            theme="light"
            eyebrow="Customer Reviews"
            title="Guest Testimonials"
            description="What guests say about their grooming, hair care, and skincare experience at Unicuts Salon."
          />
        </ScrollReveal>

        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setFormOpen((v) => !v);
              setFeedback(null);
            }}
            className="cursor-pointer rounded-full border border-gold-dark/40 bg-cream-soft px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark transition-colors hover:border-gold-dark hover:bg-obsidian hover:text-gold"
          >
            {formOpen ? "Close Review Form" : "Write a Review"}
          </button>

          {feedback && (
            <p
              role="status"
              className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
                feedback.type === "ok"
                  ? "border-emerald-600/30 bg-emerald-50 text-emerald-900"
                  : "border-red-500/30 bg-red-50 text-red-900"
              }`}
            >
              {feedback.text}
            </p>
          )}
        </div>

        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-8 max-w-2xl space-y-4 rounded-2xl border border-cream-border bg-white p-6 shadow-[var(--shadow-card)] sm:p-8"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-cream-border bg-cream/40 px-4 py-2.5 text-sm text-ink focus:border-gold-dark focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                  Service
                </label>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full rounded-xl border border-cream-border bg-cream/40 px-4 py-2.5 text-sm text-ink focus:border-gold-dark focus:outline-none"
                >
                  {options.map((title) => (
                    <option key={title} value={title}>
                      {title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Rating
              </span>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} stars`}
                    onClick={() => setRating(star)}
                    className="cursor-pointer p-1 text-gold-dark transition-transform hover:scale-110"
                  >
                    <StarIcon className="h-5 w-5" filled={star <= rating} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Your Experience *
              </label>
              <textarea
                rows={3}
                required
                minLength={5}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share a quick note about your visit..."
                className="w-full resize-none rounded-xl border border-cream-border bg-cream/40 px-4 py-2.5 text-sm text-ink focus:border-gold-dark focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-cta-gold cursor-pointer rounded-full bg-obsidian px-7 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold hover:bg-charcoal disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        )}

        {/* Testimonial Cards */}
        <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2">
          {reviews.map((review, index) => (
            <ScrollReveal key={review.id} delayMs={index * 75}>
              <article className="elevation-soft flex h-full flex-col justify-between rounded-2xl border border-cream-border bg-white p-8 hover:border-gold-dark/45 hover:shadow-[var(--shadow-card)]">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <div
                      className="flex items-center gap-1 text-gold-dark"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, starIndex) => (
                        <StarIcon
                          key={starIndex}
                          className="h-4 w-4"
                          filled={starIndex < review.rating}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-ink-muted">
                      Verified Guest
                    </span>
                  </div>

                  <p className="mt-6 font-serif text-2xl italic leading-relaxed text-ink">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-8 flex items-center gap-3.5 border-t border-cream-border pt-5">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-dark/35 bg-cream-soft font-serif text-lg font-medium text-gold-dark"
                    aria-hidden="true"
                  >
                    {review.name.charAt(0)}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {review.name}
                    </p>
                    <p className="text-xs text-gold-dark">{review.service}</p>
                  </div>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
