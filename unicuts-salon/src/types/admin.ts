/*
 * TypeScript models for the Unicuts Salon Admin Dashboard prototype (/admin).
 * Structured cleanly for future API / database integration.
 */

export type AdminSectionId =
  | "dashboard"
  | "appointments"
  | "customers"
  | "staff"
  | "services"
  | "combos"
  | "gallery"
  | "reviews"
  | "revenue"
  | "settings";

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export interface AdminAppointment {
  id: string;
  backendId?: string;
  customerName: string;
  mobile: string;
  service: string;
  stylist: string;
  date: string;
  time: string;
  estimatedAmount: number | null; // null when "Contact for pricing"
  status: AppointmentStatus;
  notes?: string;
}

export interface CustomerBookingRecord {
  bookingId: string;
  service: string;
  date: string;
  status: AppointmentStatus;
}

export interface AdminCustomer {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  totalVisits: number;
  lastVisit: string;
  notes: string;
  history: CustomerBookingRecord[];
}

export interface AdminStaff {
  id: string;
  name: string;
  role: string;
  specialization: string;
  experience: string;
  workingHours: string;
  availability: "Available" | "Busy" | "On Leave";
  active: boolean;
  assignedAppointments: number;
  image: string;
  imageAlt: string;
}

export interface AdminServiceItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price: string;
  duration: string;
  image: string;
  available: boolean;
}

export interface AdminComboItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price: string;
  duration: string;
  image: string;
  includes: string[];
  available: boolean;
}

export interface AdminGalleryItem {
  id: string;
  title: string;
  category: string;
  image: string;
  visible: boolean;
}

export type ReviewModerationStatus = "Pending" | "Approved" | "Hidden";

export interface AdminReviewItem {
  id: string;
  customerName: string;
  service: string;
  rating: number;
  comment: string;
  dateLabel: string;
  status: ReviewModerationStatus;
}

export interface ActivityLogItem {
  id: string;
  message: string;
  timestamp: string;
  kind: "booking" | "staff" | "catalog" | "review" | "settings";
}

export interface ChartDataPoint {
  label: string;
  value: number;
}

export interface ServiceRevenueRow {
  service: string;
  bookings: number;
  revenue: number;
}

export interface SalonSettingsDemo {
  salonName: string;
  tagline: string;
  subtitle: string;
  address: string;
  phone1: string;
  phone2: string;
  openingHoursNote: string;
  onlineBookingPreview: boolean;
}
