/*
 * Shared TypeScript types for the Unicuts Salon multi-step booking flow.
 * Designed to stay compatible when a real backend API / database is added later.
 */

export type BookingItemKind = "service" | "combo";

export interface BookingItemOption {
  kind: BookingItemKind;
  id: string;
  title: string;
  categoryLabel: string;
  priceLabel: string;
  description: string;
  includes?: string[];
  badge?: string;
  image?: string;
  imageAlt?: string;
  objectPosition?: string;
}

export interface StylistProfile {
  id: string;
  name: string;
  role: string;
  specialization: string;
  experience: string;
  image: string;
  imageAlt: string;
  isDemo: boolean;
}

export type SlotPeriod = "Morning" | "Afternoon" | "Evening";

export interface TimeSlot {
  id: string;
  time: string;
  period: SlotPeriod;
  available: boolean;
}

export interface CustomerDetails {
  fullName: string;
  mobile: string;
  email: string;
  notes: string;
}

export interface BookingDraft {
  selectedItem: BookingItemOption | null;
  /** Either a StylistProfile.id or "no-preference" */
  stylistId: string;
  /** Local ISO date string in YYYY-MM-DD format */
  date: string;
  timeSlotId: string;
  customer: CustomerDetails;
}

export type BookingStepNumber = 1 | 2 | 3 | 4 | 5 | 6;

export interface BookingStepMeta {
  number: BookingStepNumber;
  label: string;
  shortLabel: string;
}

export interface BookingValidationErrors {
  service?: string;
  stylist?: string;
  dateTime?: string;
  fullName?: string;
  mobile?: string;
  email?: string;
  submit?: string;
}

export interface BookingConfirmation {
  referenceCode: string;
  isPreviewOnly: boolean;
  createdAtLabel: string;
  item: BookingItemOption;
  stylistName: string;
  dateFormatted: string;
  timeLabel: string;
  customer: CustomerDetails;
}
