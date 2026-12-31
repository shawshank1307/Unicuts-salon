"use client";

import { useState } from "react";
import { AVAILABLE_IMAGE_OPTIONS } from "@/data/adminDemo";
import type {
  AdminGalleryItem,
  AdminReviewItem,
  ReviewModerationStatus,
} from "@/types/admin";
import { PlusIcon, StarIcon, TrashIcon } from "@/components/Icons";
import SalonImage from "@/components/SalonImage";

interface GalleryManagerProps {
  items: AdminGalleryItem[];
  onAdd: (item: AdminGalleryItem) => void;
  onToggleVisible: (id: string) => void;
  onDelete: (id: string) => void;
}

export function GalleryManager({
  items,
  onAdd,
  onToggleVisible,
  onDelete,
}: GalleryManagerProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Salon Ambience");
  const [image, setImage] = useState(AVAILABLE_IMAGE_OPTIONS[0].path);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      id: `gal-${Date.now()}`,
      title: title.trim(),
      category,
      image,
      visible: true,
    });
    setTitle("");
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-charcoal-border bg-obsidian-soft p-5 shadow-[var(--shadow-card)] md:grid-cols-12"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New gallery title..."
          className="rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none md:col-span-4"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none md:col-span-3"
        >
          <option value="Salon Ambience">Salon Ambience</option>
          <option value="Hair & Grooming">Hair &amp; Grooming</option>
          <option value="Skin & Beauty">Skin &amp; Beauty</option>
        </select>
        <select
          value={image}
          onChange={(e) => setImage(e.target.value)}
          className="rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none md:col-span-3"
        >
          {AVAILABLE_IMAGE_OPTIONS.map((opt) => (
            <option key={opt.path} value={opt.path}>
              {opt.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="btn-cta-gold inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gold px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-obsidian hover:bg-gold-light md:col-span-2"
        >
          <PlusIcon className="h-4 w-4" />
          Add
        </button>
      </form>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.id}
            className={`elevation-card overflow-hidden rounded-2xl border bg-obsidian-soft ${
              item.visible ? "border-charcoal-border" : "border-charcoal-border/60 opacity-60"
            }`}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-charcoal">
              <SalonImage
                src={item.image}
                alt={item.title}
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
                fallbackLabel={item.title}
              />
              <span className="glass-chip absolute left-3 top-3 rounded-full border-gold/35 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-light">
                {item.visible ? "Visible" : "Hidden"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="truncate font-serif text-xl text-cream">{item.title}</p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-sand">{item.category}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleVisible(item.id)}
                  className="cursor-pointer rounded-lg border border-gold/35 px-2.5 py-1.5 text-[11px] text-gold-light hover:bg-gold/12"
                >
                  {item.visible ? "Hide" : "Show"}
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label={`Remove ${item.title}`}
                  className="cursor-pointer rounded-lg border border-red-400/35 px-2 py-1.5 text-red-200 hover:bg-red-500/15"
                >
                  <TrashIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

interface ReviewsManagerProps {
  reviews: AdminReviewItem[];
  onSetStatus: (id: string, status: ReviewModerationStatus) => void;
  onDelete: (id: string) => void;
}

const REV_BADGE: Record<ReviewModerationStatus, string> = {
  Approved: "border-emerald-400/35 bg-emerald-500/12 text-emerald-200",
  Pending: "border-amber-400/35 bg-amber-500/12 text-amber-200",
  Hidden: "border-charcoal-border bg-obsidian text-sand",
};

export function ReviewsManager({
  reviews,
  onSetStatus,
  onDelete,
}: ReviewsManagerProps) {
  const [filter, setFilter] = useState<"All" | ReviewModerationStatus>("All");
  const visible =
    filter === "All" ? reviews : reviews.filter((r) => r.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-charcoal-border bg-obsidian-soft p-5 shadow-[var(--shadow-card)]">
        <p className="text-xs text-sand">
          <strong className="text-gold-light">Sample Reviews Only:</strong> Moderation
          actions simulate approving, hiding, or removing feedback.
        </p>
        <div className="flex flex-wrap gap-2">
          {(["All", "Pending", "Approved", "Hidden"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] ${
                filter === tab
                  ? "bg-gold text-obsidian shadow-[var(--shadow-gold)]"
                  : "glass-chip text-sand hover:text-cream"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {visible.map((rev) => (
          <article
            key={rev.id}
            className="elevation-soft flex h-full flex-col justify-between rounded-2xl border border-charcoal-border bg-obsidian-soft p-6"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1 text-gold">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <StarIcon key={i} className="h-3.5 w-3.5" filled={i < rev.rating} />
                  ))}
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${REV_BADGE[rev.status]}`}
                >
                  {rev.status}
                </span>
              </div>
              <p className="mt-4 font-serif text-xl italic text-cream/95">
                &ldquo;{rev.comment}&rdquo;
              </p>
              <p className="mt-3 text-xs text-sand">
                <span className="font-semibold text-cream">{rev.customerName}</span> •{" "}
                {rev.service}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2 border-t border-charcoal-border pt-4">
              {rev.status !== "Approved" && (
                <button
                  type="button"
                  onClick={() => onSetStatus(rev.id, "Approved")}
                  className="cursor-pointer rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-200 hover:bg-emerald-500/20"
                >
                  Approve
                </button>
              )}
              {rev.status !== "Hidden" && (
                <button
                  type="button"
                  onClick={() => onSetStatus(rev.id, "Hidden")}
                  className="cursor-pointer rounded-lg border border-charcoal-border px-3 py-1.5 text-xs text-sand hover:border-gold/45 hover:text-cream"
                >
                  Hide
                </button>
              )}
              <button
                type="button"
                onClick={() => onDelete(rev.id)}
                className="ml-auto cursor-pointer rounded-lg border border-red-400/35 px-2.5 py-1.5 text-xs text-red-200 hover:bg-red-500/15"
              >
                Remove
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
