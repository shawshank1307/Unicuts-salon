/*
 * Typed HTTP client for the Unicuts Salon FastAPI backend.
 */

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  const { token, headers, ...rest } = options;
  const mergedHeaders = new Headers(headers);
  if (!mergedHeaders.has("Content-Type") && rest.body !== undefined) {
    mergedHeaders.set("Content-Type", "application/json");
  }
  if (token) {
    mergedHeaders.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: mergedHeaders,
    cache: "no-store",
  });

  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const errBody = (await response.json()) as {
        detail?: string | Array<{ msg?: string }>;
      };
      if (typeof errBody.detail === "string") {
        detail = errBody.detail;
      } else if (Array.isArray(errBody.detail) && errBody.detail[0]?.msg) {
        detail = errBody.detail[0].msg;
      }
    } catch {
      // Ignore non-JSON error payloads
    }
    throw new ApiError(response.status, detail);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

// --- Backend DTOs ---

export interface ApiService {
  id: string;
  title: string;
  category: string;
  price_label: string;
  price_amount: number | null;
  duration_minutes: number;
  duration_label: string;
  description: string;
  image: string;
  image_alt: string;
  badge: string | null;
  object_position: string | null;
  available: boolean;
  sort_order: number;
}

export interface ApiCombo {
  id: string;
  title: string;
  audience: string;
  price_label: string;
  price_amount: number | null;
  duration_minutes: number;
  duration_label: string;
  badge: string | null;
  description: string;
  includes: string[];
  image: string;
  available: boolean;
  sort_order: number;
}

export interface ApiStylist {
  id: string;
  name: string;
  role: string;
  specialization: string;
  experience: string;
  working_hours: string;
  availability: "Available" | "Busy" | "On Leave";
  active: boolean;
  is_demo: boolean;
  image: string;
  image_alt: string;
  sort_order: number;
}

export interface ApiGalleryItem {
  id: string;
  title: string;
  category: string;
  caption: string;
  image: string;
  image_alt: string;
  object_position: string | null;
  visible: boolean;
  sort_order: number;
}

export interface ApiReview {
  id: string;
  customer_name: string;
  service: string;
  rating: number;
  comment: string;
  date_label: string;
  status: "Pending" | "Approved" | "Hidden";
}

export interface ApiSalonSettings {
  salon_name: string;
  tagline: string;
  subtitle: string;
  address: string;
  phone_1: string;
  phone_2: string;
  opening_hours_note: string;
  online_booking_enabled: boolean;
}

export interface ApiPublicCatalog {
  settings: ApiSalonSettings;
  services: ApiService[];
  combos: ApiCombo[];
  stylists: ApiStylist[];
  gallery: ApiGalleryItem[];
  reviews: ApiReview[];
}

export interface ApiTimeSlot {
  id: string;
  time: string;
  period: "Morning" | "Afternoon" | "Evening";
  available: boolean;
}

export interface ApiBooking {
  id: string;
  reference_code: string;
  item_kind: "service" | "combo";
  item_id: string;
  item_title: string;
  stylist_id: string | null;
  stylist_name: string;
  appointment_date: string;
  time_slot_id: string;
  time_label: string;
  estimated_amount: number | null;
  status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
  customer_name: string;
  customer_mobile: string;
  customer_email: string | null;
  notes: string | null;
  created_at: string;
}

export interface ApiCustomer {
  id: string;
  full_name: string;
  mobile: string;
  email: string | null;
  total_visits: number;
  last_visit_date: string | null;
  notes: string;
  history: Array<{
    booking_id: string;
    reference_code: string;
    service: string;
    date: string;
    time: string;
    status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
  }>;
}

export interface ApiAdminUser {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
}

export interface ApiTokenResponse {
  access_token: string;
  token_type: string;
  user: ApiAdminUser;
}

export interface ApiDashboardSummary {
  todays_appointments: number;
  pending_appointments: number;
  total_customers: number;
  active_stylists: number;
  estimated_revenue: number;
  weekly_appointments: Array<{ label: string; value: number }>;
  revenue_trends: Array<{ label: string; value: number }>;
  top_services: Array<{ service: string; bookings: number; revenue: number }>;
  recent_activity: Array<{
    id: string;
    message: string;
    kind: "booking" | "staff" | "catalog" | "review" | "settings";
    created_at: string;
  }>;
}

export interface ApiRevenueResponse {
  period: "daily" | "weekly" | "monthly";
  total_estimated_revenue: number;
  completed_revenue: number;
  trends: Array<{ label: string; value: number }>;
  by_service: Array<{ service: string; bookings: number; revenue: number }>;
}

// --- Public API calls ---

export function fetchPublicCatalog(): Promise<ApiPublicCatalog> {
  return apiRequest<ApiPublicCatalog>("/api/v1/catalog");
}

export function fetchAvailableSlots(
  dateIso: string,
  stylistId?: string
): Promise<ApiTimeSlot[]> {
  const params = new URLSearchParams({ date: dateIso });
  if (stylistId) {
    params.set("stylist_id", stylistId);
  }
  return apiRequest<ApiTimeSlot[]>(`/api/v1/bookings/slots?${params.toString()}`);
}

export function createBooking(payload: {
  item_kind: "service" | "combo";
  item_id: string;
  stylist_id: string;
  date: string;
  time_slot_id: string;
  full_name: string;
  mobile: string;
  email?: string | null;
  notes?: string | null;
}): Promise<ApiBooking> {
  return apiRequest<ApiBooking>("/api/v1/bookings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function lookupBookingStatus(
  referenceCode: string,
  mobile: string
): Promise<ApiBooking> {
  const params = new URLSearchParams({ mobile });
  return apiRequest<ApiBooking>(
    `/api/v1/bookings/${encodeURIComponent(referenceCode.trim().toUpperCase())}?${params.toString()}`
  );
}

export function submitPublicReview(payload: {
  customer_name: string;
  service: string;
  rating: number;
  comment: string;
}): Promise<ApiReview> {
  return apiRequest<ApiReview>("/api/v1/reviews", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// --- Auth & Admin API calls ---

export function loginAdmin(
  email: string,
  password: string
): Promise<ApiTokenResponse> {
  return apiRequest<ApiTokenResponse>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function fetchCurrentAdmin(token: string): Promise<ApiAdminUser> {
  return apiRequest<ApiAdminUser>("/api/v1/auth/me", { token });
}

export function fetchAdminDashboard(token: string): Promise<ApiDashboardSummary> {
  return apiRequest<ApiDashboardSummary>("/api/v1/admin/dashboard", { token });
}

export function fetchAdminRevenue(
  token: string,
  period: "daily" | "weekly" | "monthly"
): Promise<ApiRevenueResponse> {
  return apiRequest<ApiRevenueResponse>(`/api/v1/admin/revenue?period=${period}`, {
    token,
  });
}

export function fetchAdminAppointments(token: string): Promise<ApiBooking[]> {
  return apiRequest<ApiBooking[]>("/api/v1/admin/appointments", { token });
}

export function updateAdminAppointment(
  token: string,
  id: string,
  payload: {
    status?: "Pending" | "Confirmed" | "Completed" | "Cancelled";
    date?: string;
    time_slot_id?: string;
    stylist_id?: string;
    notes?: string;
  }
): Promise<ApiBooking> {
  return apiRequest<ApiBooking>(`/api/v1/admin/appointments/${id}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(payload),
  });
}

export function fetchAdminCustomers(token: string): Promise<ApiCustomer[]> {
  return apiRequest<ApiCustomer[]>("/api/v1/admin/customers", { token });
}

export function updateAdminCustomer(
  token: string,
  id: string,
  payload: { notes?: string; full_name?: string; email?: string | null }
): Promise<ApiCustomer> {
  return apiRequest<ApiCustomer>(`/api/v1/admin/customers/${id}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(payload),
  });
}

export function fetchAdminStaff(token: string): Promise<ApiStylist[]> {
  return apiRequest<ApiStylist[]>("/api/v1/admin/staff", { token });
}

export function createAdminStaff(
  token: string,
  payload: {
    id: string;
    name: string;
    role: string;
    specialization: string;
    experience: string;
    working_hours?: string;
    availability?: "Available" | "Busy" | "On Leave";
    active?: boolean;
    is_demo?: boolean;
    image?: string;
    image_alt?: string;
  }
): Promise<ApiStylist> {
  return apiRequest<ApiStylist>("/api/v1/admin/staff", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function updateAdminStaff(
  token: string,
  id: string,
  payload: Partial<Pick<ApiStylist, "active" | "availability">>
): Promise<ApiStylist> {
  return apiRequest<ApiStylist>(`/api/v1/admin/staff/${id}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(payload),
  });
}

export function deleteAdminStaff(token: string, id: string): Promise<void> {
  return apiRequest<void>(`/api/v1/admin/staff/${id}`, {
    method: "DELETE",
    token,
  });
}

export function fetchAdminServices(token: string): Promise<ApiService[]> {
  return apiRequest<ApiService[]>("/api/v1/admin/services", { token });
}

export function createAdminService(
  token: string,
  payload: Partial<ApiService> & { id: string; title: string; category: string; description: string }
): Promise<ApiService> {
  return apiRequest<ApiService>("/api/v1/admin/services", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function updateAdminService(
  token: string,
  id: string,
  payload: Partial<ApiService>
): Promise<ApiService> {
  return apiRequest<ApiService>(`/api/v1/admin/services/${id}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(payload),
  });
}

export function deleteAdminService(token: string, id: string): Promise<void> {
  return apiRequest<void>(`/api/v1/admin/services/${id}`, {
    method: "DELETE",
    token,
  });
}

export function fetchAdminCombos(token: string): Promise<ApiCombo[]> {
  return apiRequest<ApiCombo[]>("/api/v1/admin/combos", { token });
}

export function createAdminCombo(
  token: string,
  payload: Partial<ApiCombo> & {
    id: string;
    title: string;
    audience: string;
    price_label: string;
    description: string;
  }
): Promise<ApiCombo> {
  return apiRequest<ApiCombo>("/api/v1/admin/combos", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function updateAdminCombo(
  token: string,
  id: string,
  payload: Partial<ApiCombo>
): Promise<ApiCombo> {
  return apiRequest<ApiCombo>(`/api/v1/admin/combos/${id}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(payload),
  });
}

export function deleteAdminCombo(token: string, id: string): Promise<void> {
  return apiRequest<void>(`/api/v1/admin/combos/${id}`, {
    method: "DELETE",
    token,
  });
}

export function fetchAdminGallery(token: string): Promise<ApiGalleryItem[]> {
  return apiRequest<ApiGalleryItem[]>("/api/v1/admin/gallery", { token });
}

export function createAdminGalleryItem(
  token: string,
  payload: {
    id: string;
    title: string;
    category: string;
    image: string;
    caption?: string;
    image_alt?: string;
    visible?: boolean;
  }
): Promise<ApiGalleryItem> {
  return apiRequest<ApiGalleryItem>("/api/v1/admin/gallery", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export function updateAdminGalleryItem(
  token: string,
  id: string,
  payload: Partial<ApiGalleryItem>
): Promise<ApiGalleryItem> {
  return apiRequest<ApiGalleryItem>(`/api/v1/admin/gallery/${id}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(payload),
  });
}

export function deleteAdminGalleryItem(token: string, id: string): Promise<void> {
  return apiRequest<void>(`/api/v1/admin/gallery/${id}`, {
    method: "DELETE",
    token,
  });
}

export function fetchAdminReviews(token: string): Promise<ApiReview[]> {
  return apiRequest<ApiReview[]>("/api/v1/admin/reviews", { token });
}

export function moderateAdminReview(
  token: string,
  id: string,
  status: "Pending" | "Approved" | "Hidden"
): Promise<ApiReview> {
  return apiRequest<ApiReview>(`/api/v1/admin/reviews/${id}`, {
    method: "PATCH",
    token,
    body: JSON.stringify({ status }),
  });
}

export function deleteAdminReview(token: string, id: string): Promise<void> {
  return apiRequest<void>(`/api/v1/admin/reviews/${id}`, {
    method: "DELETE",
    token,
  });
}

export function fetchAdminSettings(token: string): Promise<ApiSalonSettings> {
  return apiRequest<ApiSalonSettings>("/api/v1/admin/settings", { token });
}

export function updateAdminSettings(
  token: string,
  payload: Partial<ApiSalonSettings>
): Promise<ApiSalonSettings> {
  return apiRequest<ApiSalonSettings>("/api/v1/admin/settings", {
    method: "PUT",
    token,
    body: JSON.stringify(payload),
  });
}
