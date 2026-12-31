import {
  COMBO_OFFERS,
  DEMO_SLOT_TEMPLATES,
  DEMO_STYLISTS,
  NO_PREFERENCE_STYLIST_ID,
  SERVICES,
} from "@/data/salonData";
import {
  createBooking,
  fetchAvailableSlots,
  type ApiCombo,
  type ApiService,
  type ApiStylist,
} from "@/lib/apiClient";
import type {
  BookingConfirmation,
  BookingDraft,
  BookingItemKind,
  BookingItemOption,
  BookingValidationErrors,
  CustomerDetails,
  StylistProfile,
  TimeSlot,
} from "@/types/booking";

/*
 * Booking service abstraction backed by the FastAPI backend,
 * with local constants retained as initial/SSR fallback data.
 */

export function mapApiServiceToBookingOption(service: ApiService): BookingItemOption {
  return {
    kind: "service",
    id: service.id,
    title: service.title,
    categoryLabel: service.category,
    priceLabel: service.price_label,
    description: service.description,
    badge: service.badge ?? undefined,
    image: service.image,
    imageAlt: service.image_alt,
    objectPosition: service.object_position ?? undefined,
  };
}

export function mapApiComboToBookingOption(combo: ApiCombo): BookingItemOption {
  return {
    kind: "combo",
    id: combo.id,
    title: combo.title,
    categoryLabel: combo.audience,
    priceLabel: combo.price_label,
    description: combo.description,
    includes: combo.includes,
    badge: combo.badge ?? undefined,
    image: combo.image,
  };
}

export function mapApiStylistToProfile(stylist: ApiStylist): StylistProfile {
  return {
    id: stylist.id,
    name: stylist.name,
    role: stylist.role,
    specialization: stylist.specialization,
    experience: stylist.experience,
    image: stylist.image,
    imageAlt: stylist.image_alt,
    isDemo: stylist.is_demo,
  };
}

export function getBookingItems(): {
  combos: BookingItemOption[];
  services: BookingItemOption[];
  all: BookingItemOption[];
} {
  const combos: BookingItemOption[] = COMBO_OFFERS.map((combo) => ({
    kind: "combo",
    id: combo.id,
    title: combo.title,
    categoryLabel: combo.audience,
    priceLabel: combo.price,
    description: combo.description,
    includes: combo.includes,
    badge: combo.badge,
  }));

  const services: BookingItemOption[] = SERVICES.map((service) => ({
    kind: "service",
    id: service.id,
    title: service.title,
    categoryLabel: service.category,
    priceLabel: service.priceLabel,
    description: service.description,
    badge: service.badge,
    image: service.image,
    imageAlt: service.imageAlt,
    objectPosition: service.objectPosition,
  }));

  return { combos, services, all: [...combos, ...services] };
}

export function findBookingItem(
  kind: string | null,
  id: string | null
): BookingItemOption | null {
  if (!id) return null;
  const { all } = getBookingItems();
  if (kind === "service" || kind === "combo") {
    return (
      all.find((item) => item.kind === (kind as BookingItemKind) && item.id === id) ??
      null
    );
  }
  return all.find((item) => item.id === id) ?? null;
}

export function getDemoStylists(): StylistProfile[] {
  return DEMO_STYLISTS;
}

export function getStylistDisplayName(
  stylistId: string,
  stylists: StylistProfile[] = DEMO_STYLISTS
): string {
  if (!stylistId || stylistId === NO_PREFERENCE_STYLIST_ID) {
    return "No Preference (Any Available Stylist)";
  }
  const found = stylists.find((stylist) => stylist.id === stylistId);
  return found ? found.name : "No Preference (Any Available Stylist)";
}

/** Formats a Date as local YYYY-MM-DD (avoids UTC timezone shift). */
export function toLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatReadableDate(isoDate: string): string {
  if (!isoDate) return "";
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  const localDate = new Date(year, month - 1, day);
  return localDate.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/*
 * Deterministic demo availability by date so unavailable slots stay consistent
 * during navigation and never flicker randomly on re-renders.
 */
export function getDemoTimeSlots(isoDate: string): TimeSlot[] {
  if (!isoDate) {
    return DEMO_SLOT_TEMPLATES.map((slot) => ({ ...slot, available: true }));
  }

  const seed = isoDate
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  return DEMO_SLOT_TEMPLATES.map((slot, index) => {
    const isUnavailable = (index + seed) % 4 === 1;
    return { ...slot, available: !isUnavailable };
  });
}

/** Validates standard 10-digit Indian mobile numbers (with optional +91 / 0 prefix). */
export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidIndianMobile(raw: string): boolean {
  const normalized = normalizeIndianMobile(raw);
  return /^[6-9]\d{9}$/.test(normalized);
}

export function isValidEmail(raw: string): boolean {
  if (!raw.trim()) return true; // Optional field
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

export function validateCustomerDetails(
  customer: CustomerDetails
): BookingValidationErrors {
  const errors: BookingValidationErrors = {};
  const trimmedName = customer.fullName.trim();

  if (!trimmedName) {
    errors.fullName = "Please enter your full name.";
  } else if (trimmedName.length < 2) {
    errors.fullName = "Name should be at least 2 characters long.";
  }

  if (!customer.mobile.trim()) {
    errors.mobile = "Please enter your 10-digit mobile number.";
  } else if (!isValidIndianMobile(customer.mobile)) {
    errors.mobile =
      "Enter a valid 10-digit Indian mobile number (starting with 6–9).";
  }

  if (!isValidEmail(customer.email)) {
    errors.email = "Please enter a valid email address or leave this blank.";
  }

  return errors;
}

export async function getLiveTimeSlots(
  isoDate: string,
  stylistId?: string
): Promise<TimeSlot[]> {
  if (!isoDate) {
    return DEMO_SLOT_TEMPLATES.map((slot) => ({ ...slot, available: true }));
  }
  return fetchAvailableSlots(isoDate, stylistId);
}

/*
 * Submits a real appointment booking to the FastAPI backend.
 */
export async function submitBooking(
  draft: BookingDraft
): Promise<BookingConfirmation> {
  if (!draft.selectedItem) {
    throw new Error("Please select a service or combo before booking.");
  }

  const normalizedDigits = normalizeIndianMobile(draft.customer.mobile);
  const created = await createBooking({
    item_kind: draft.selectedItem.kind,
    item_id: draft.selectedItem.id,
    stylist_id: draft.stylistId || NO_PREFERENCE_STYLIST_ID,
    date: draft.date,
    time_slot_id: draft.timeSlotId,
    full_name: draft.customer.fullName.trim(),
    mobile: normalizedDigits,
    email: draft.customer.email.trim() || null,
    notes: draft.customer.notes.trim() || null,
  });

  return {
    referenceCode: created.reference_code,
    isPreviewOnly: false,
    createdAtLabel: `Status: ${created.status}`,
    item: draft.selectedItem,
    stylistName: created.stylist_name,
    dateFormatted: formatReadableDate(created.appointment_date),
    timeLabel: created.time_label,
    customer: {
      fullName: created.customer_name,
      mobile: created.customer_mobile,
      email: created.customer_email ?? "",
      notes: created.notes ?? "",
    },
  };
}

export async function submitBookingPreview(
  draft: BookingDraft
): Promise<BookingConfirmation> {
  return submitBooking(draft);
}
