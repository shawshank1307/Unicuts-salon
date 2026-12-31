"use client";

import { useState, type FormEvent } from "react";
import { AVAILABLE_IMAGE_OPTIONS } from "@/data/adminDemo";
import type { AdminComboItem, AdminServiceItem } from "@/types/admin";
import {
  CloseIcon,
  EditIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/Icons";
import SalonImage from "@/components/SalonImage";

interface BaseCatalogItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price: string;
  duration: string;
  image: string;
  available: boolean;
  includes?: string[];
}

interface CatalogManagerProps {
  mode: "services" | "combos";
  items: AdminServiceItem[] | AdminComboItem[];
  onSave: (item: BaseCatalogItem, isNew: boolean) => void;
  onDelete: (id: string) => void;
  onToggleAvailable: (id: string) => void;
}

const EMPTY_FORM = {
  id: "",
  name: "",
  description: "",
  category: "Hair",
  price: "Contact for pricing",
  duration: "45 min",
  image: AVAILABLE_IMAGE_OPTIONS[2].path,
  includesText: "",
  available: true,
};

export default function CatalogManager({
  mode,
  items,
  onSave,
  onDelete,
  onToggleAvailable,
}: CatalogManagerProps) {
  const isCombo = mode === "combos";
  const [modalOpen, setModalOpen] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);

  const openCreate = () => {
    setIsNew(true);
    setForm({
      ...EMPTY_FORM,
      id: `${isCombo ? "combo" : "svc"}-${Date.now()}`,
      category: isCombo ? "Complete Package" : "Hair",
      price: isCombo ? "₹999" : "Contact for pricing",
    });
    setModalOpen(true);
  };

  const openEdit = (item: BaseCatalogItem) => {
    setIsNew(false);
    setForm({
      id: item.id,
      name: item.name,
      description: item.description,
      category: item.category,
      price: item.price,
      duration: item.duration,
      image: item.image,
      includesText: item.includes ? item.includes.join(", ") : "",
      available: item.available,
    });
    setModalOpen(true);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    onSave(
      {
        id: form.id,
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        price: form.price.trim() || "Contact for pricing",
        duration: form.duration.trim(),
        image: form.image,
        available: form.available,
        ...(isCombo
          ? {
              includes: form.includesText
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            }
          : {}),
      },
      isNew
    );
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-charcoal-border bg-obsidian-soft p-5 shadow-[var(--shadow-card)]">
        <p className="text-xs text-sand">
          Updates here save directly to the live Unicuts Salon catalog and{" "}
          <code className="text-gold-light">/book</code> options.
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="btn-cta-gold inline-flex cursor-pointer items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian hover:bg-gold-light"
        >
          <PlusIcon className="h-4 w-4" />
          <span>Add {isCombo ? "Combo" : "Service"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {(items as BaseCatalogItem[]).map((item) => (
          <article
            key={item.id}
            className={`elevation-card flex h-full flex-col overflow-hidden rounded-2xl border bg-obsidian-soft ${
              item.available
                ? "border-charcoal-border hover:border-gold/50"
                : "border-charcoal-border/60 opacity-65"
            }`}
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-charcoal">
              <SalonImage
                src={item.image}
                alt={item.name}
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
                fallbackLabel={item.name}
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent"
                aria-hidden="true"
              />
              <span
                className={`glass-chip absolute left-3 top-3 rounded-full px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${
                  item.available ? "border-emerald-400/40 text-emerald-200" : "border-red-400/40 text-red-200"
                }`}
              >
                {item.available ? "Available" : "Paused"}
              </span>
              <span className="glass-chip absolute bottom-3 right-3 rounded-full border-gold/40 px-3 py-1 text-xs font-semibold text-gold-light">
                {item.price}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <div className="flex justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                <span>{item.category}</span>
                <span className="text-sand">{item.duration}</span>
              </div>
              <h3 className="mt-2 font-serif text-2xl text-cream">{item.name}</h3>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-sand">
                {item.description}
              </p>

              {item.includes && item.includes.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.includes.map((inc) => (
                    <span
                      key={inc}
                      className="rounded-full border border-gold/25 bg-obsidian px-2.5 py-0.5 text-[10px] text-cream/90"
                    >
                      {inc}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-charcoal-border pt-4">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-charcoal-border px-3 py-2 text-xs text-cream hover:border-gold/55 hover:text-gold-light"
                >
                  <EditIcon className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onToggleAvailable(item.id)}
                  className="cursor-pointer rounded-lg border border-gold/35 px-3 py-2 text-xs text-gold-light hover:bg-gold/12"
                >
                  {item.available ? "Pause" : "Enable"}
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label={`Remove ${item.name}`}
                  className="cursor-pointer rounded-lg border border-red-400/35 px-2.5 py-2 text-red-200 hover:bg-red-500/15"
                >
                  <TrashIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${isNew ? "Add" : "Edit"} ${isCombo ? "combo" : "service"}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/78 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel elevation-modal relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6"
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close form"
              className="glass-chip absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-cream hover:text-gold"
            >
              <CloseIcon className="h-4 w-4" />
            </button>

            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
              Catalog Editor
            </p>
            <h3 className="mt-1 font-serif text-3xl text-cream">
              {isNew ? "Add" : "Edit"} {isCombo ? "Combo Offer" : "Service"}
            </h3>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                  Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                    Category
                  </label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                    Price
                  </label>
                  <input
                    type="text"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                    Image
                  </label>
                  <select
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none"
                  >
                    {AVAILABLE_IMAGE_OPTIONS.map((opt) => (
                      <option key={opt.path} value={opt.path}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {isCombo && (
                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                    Includes (comma separated)
                  </label>
                  <input
                    type="text"
                    value={form.includesText}
                    onChange={(e) => setForm({ ...form, includesText: e.target.value })}
                    placeholder="Haircut, Beard, Detan, Hair Spa"
                    className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full resize-none rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-cream">
                <input
                  type="checkbox"
                  checked={form.available}
                  onChange={(e) => setForm({ ...form, available: e.target.checked })}
                  className="accent-gold"
                />
                Available for online booking
              </label>

              <button
                type="submit"
                className="btn-cta-gold w-full cursor-pointer rounded-full bg-gold px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-light"
              >
                Save {isCombo ? "Combo" : "Service"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
