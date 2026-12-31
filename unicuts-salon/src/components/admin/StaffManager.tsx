"use client";

import { useState, type FormEvent } from "react";
import type { AdminStaff } from "@/types/admin";
import { CloseIcon, PlusIcon, TrashIcon } from "@/components/Icons";
import SalonImage from "@/components/SalonImage";

interface NewStaffInput {
  id: string;
  name: string;
  role: string;
  specialization: string;
  experience: string;
  workingHours: string;
  image: string;
}

interface StaffManagerProps {
  staff: AdminStaff[];
  onCreateStaff?: (staff: NewStaffInput) => Promise<void> | void;
  onDeleteStaff?: (id: string) => Promise<void> | void;
  onToggleActive: (id: string) => void;
  onChangeAvailability: (id: string, availability: AdminStaff["availability"]) => void;
}

const AVAIL_BADGE: Record<AdminStaff["availability"], string> = {
  Available: "border-emerald-400/35 bg-emerald-500/12 text-emerald-200",
  Busy: "border-amber-400/35 bg-amber-500/12 text-amber-200",
  "On Leave": "border-red-400/35 bg-red-500/12 text-red-200",
};

const STAFF_IMAGE_OPTIONS = [
  { label: "Stylist Portrait 1", path: "/images/team-aarav.jpg" },
  { label: "Stylist Portrait 2", path: "/images/team-meera.jpg" },
  { label: "Stylist Portrait 3", path: "/images/team-kabir.jpg" },
  { label: "Salon Studio", path: "/images/hero-salon.jpg" },
];

export default function StaffManager({
  staff,
  onCreateStaff,
  onDeleteStaff,
  onToggleActive,
  onChangeAvailability,
}: StaffManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("Hair & Grooming Stylist");
  const [specialization, setSpecialization] = useState("Haircuts, Styling & Grooming");
  const [experience, setExperience] = useState("5+ Years Experience");
  const [workingHours, setWorkingHours] = useState("10:00 AM – 8:00 PM");
  const [image, setImage] = useState(STAFF_IMAGE_OPTIONS[0].path);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !onCreateStaff) return;
    const slugBase = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const id = `${slugBase || "stylist"}-${Date.now().toString().slice(-4)}`;
    await onCreateStaff({
      id,
      name: name.trim(),
      role: role.trim(),
      specialization: specialization.trim(),
      experience: experience.trim(),
      workingHours: workingHours.trim(),
      image,
    });
    setName("");
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-charcoal-border bg-obsidian-soft p-5 shadow-[var(--shadow-card)]">
        <p className="text-xs text-sand">
          Manage salon stylists, working hours, and live booking availability.
        </p>
        {onCreateStaff && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn-cta-gold inline-flex cursor-pointer items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian hover:bg-gold-light"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Add Stylist</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {staff.map((member) => (
          <article
            key={member.id}
            className={`elevation-card overflow-hidden rounded-2xl border bg-obsidian-soft ${
              member.active
                ? "border-charcoal-border hover:border-gold/50"
                : "border-charcoal-border/60 opacity-70"
            }`}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-charcoal">
              <SalonImage
                src={member.image}
                alt={member.imageAlt}
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover object-top"
                fallbackLabel={member.name}
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent"
                aria-hidden="true"
              />
              <span
                className={`absolute left-3 top-3 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] backdrop-blur-sm ${AVAIL_BADGE[member.availability]}`}
              >
                {member.availability}
              </span>
              <span className="glass-chip absolute right-3 top-3 rounded-full border-gold/35 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-cream">
                {member.active ? "Active" : "Inactive"}
              </span>
            </div>

            <div className="space-y-4 p-6">
              <div>
                <h3 className="font-serif text-2xl text-cream">{member.name}</h3>
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-gold">
                  {member.experience}
                </p>
                <p className="mt-2 text-xs text-sand">{member.specialization}</p>
              </div>

              <div className="space-y-1.5 border-y border-charcoal-border py-3 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-sand">Working Hours</span>
                  <span className="text-right text-cream/90">{member.workingHours}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-sand">Assigned Appts</span>
                  <span className="font-semibold text-gold-light">
                    {member.assignedAppointments}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={`Availability for ${member.name}`}
                  value={member.availability}
                  onChange={(e) =>
                    onChangeAvailability(
                      member.id,
                      e.target.value as AdminStaff["availability"]
                    )
                  }
                  className="min-w-0 flex-1 rounded-xl border border-charcoal-border bg-obsidian px-3 py-2 text-xs text-cream focus:border-gold focus:outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="Busy">Busy</option>
                  <option value="On Leave">On Leave</option>
                </select>

                <button
                  type="button"
                  onClick={() => onToggleActive(member.id)}
                  className={`cursor-pointer rounded-xl border px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                    member.active
                      ? "border-amber-400/35 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20"
                      : "border-emerald-400/35 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20"
                  }`}
                >
                  {member.active ? "Pause" : "Activate"}
                </button>

                {onDeleteStaff && (
                  <button
                    type="button"
                    aria-label={`Delete ${member.name}`}
                    onClick={() => onDeleteStaff(member.id)}
                    className="cursor-pointer rounded-xl border border-red-400/35 bg-red-500/10 p-2 text-red-200 transition-colors hover:bg-red-500/20"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add salon stylist"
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
              Team Roster
            </p>
            <h3 className="mt-1 font-serif text-3xl text-cream">Add Stylist</h3>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                  Full Name *
                </label>
                <input
                  required
                  minLength={2}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                    Role
                  </label>
                  <input
                    required
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                    Experience
                  </label>
                  <input
                    required
                    type="text"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                  Specialization
                </label>
                <input
                  required
                  type="text"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                    Working Hours
                  </label>
                  <input
                    type="text"
                    value={workingHours}
                    onChange={(e) => setWorkingHours(e.target.value)}
                    className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand">
                    Portrait
                  </label>
                  <select
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-2.5 text-sm text-cream focus:border-gold focus:outline-none"
                  >
                    {STAFF_IMAGE_OPTIONS.map((opt) => (
                      <option key={opt.path} value={opt.path}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="btn-cta-gold w-full cursor-pointer rounded-full bg-gold px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-light"
              >
                Save Stylist
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
