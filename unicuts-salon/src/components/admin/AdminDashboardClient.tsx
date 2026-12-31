"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  ADMIN_NAV_ITEMS,
  INITIAL_ACTIVITY,
  INITIAL_APPOINTMENTS,
  INITIAL_COMBOS,
  INITIAL_CUSTOMERS,
  INITIAL_GALLERY,
  INITIAL_REVIEWS,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  INITIAL_STAFF,
} from "@/data/adminDemo";
import {
  ApiError,
  createAdminCombo,
  createAdminGalleryItem,
  createAdminService,
  createAdminStaff,
  deleteAdminCombo,
  deleteAdminGalleryItem,
  deleteAdminReview,
  deleteAdminService,
  deleteAdminStaff,
  fetchAdminAppointments,
  fetchAdminCombos,
  fetchAdminCustomers,
  fetchAdminDashboard,
  fetchAdminGallery,
  fetchAdminReviews,
  fetchAdminServices,
  fetchAdminSettings,
  fetchAdminStaff,
  fetchCurrentAdmin,
  loginAdmin,
  moderateAdminReview,
  updateAdminAppointment,
  updateAdminCombo,
  updateAdminCustomer,
  updateAdminGalleryItem,
  updateAdminService,
  updateAdminSettings,
  updateAdminStaff,
  type ApiAdminUser,
  type ApiBooking,
  type ApiCombo,
  type ApiCustomer,
  type ApiDashboardSummary,
  type ApiGalleryItem,
  type ApiReview,
  type ApiSalonSettings,
  type ApiService,
  type ApiStylist,
} from "@/lib/apiClient";
import type {
  ActivityLogItem,
  AdminAppointment,
  AdminComboItem,
  AdminCustomer,
  AdminGalleryItem,
  AdminReviewItem,
  AdminSectionId,
  AdminServiceItem,
  AdminStaff,
  AppointmentStatus,
  ReviewModerationStatus,
  SalonSettingsDemo,
} from "@/types/admin";
import { MenuIcon, ScissorsIcon } from "@/components/Icons";
import AdminOverview from "./AdminOverview";
import AdminSidebar from "./AdminSidebar";
import AppointmentsManager from "./AppointmentsManager";
import CatalogManager from "./CatalogManager";
import CustomersManager from "./CustomersManager";
import { GalleryManager, ReviewsManager } from "./GalleryReviewsManager";
import RevenueView from "./RevenueView";
import SettingsView from "./SettingsView";
import StaffManager from "./StaffManager";

const ADMIN_TOKEN_STORAGE_KEY = "unicuts_admin_token";

const TIME_TO_SLOT_ID: Record<string, string> = {
  "10:00 AM": "slot-1000",
  "10:45 AM": "slot-1045",
  "11:30 AM": "slot-1130",
  "12:30 PM": "slot-1230",
  "2:00 PM": "slot-1400",
  "3:00 PM": "slot-1500",
  "4:00 PM": "slot-1600",
  "5:30 PM": "slot-1730",
  "6:30 PM": "slot-1830",
  "7:30 PM": "slot-1930",
};

function parsePriceAmount(priceLabel: string): number | null {
  const digits = priceLabel.replace(/[^0-9]/g, "");
  if (!digits) return null;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

function mapBooking(b: ApiBooking): AdminAppointment {
  return {
    id: b.reference_code,
    backendId: b.id,
    customerName: b.customer_name,
    mobile: b.customer_mobile,
    service: b.item_title,
    stylist: b.stylist_name,
    date: b.appointment_date,
    time: b.time_label,
    estimatedAmount: b.estimated_amount,
    status: b.status,
    notes: b.notes ?? undefined,
  };
}

function mapCustomer(c: ApiCustomer): AdminCustomer {
  return {
    id: c.id,
    name: c.full_name,
    mobile: c.mobile,
    email: c.email ?? undefined,
    totalVisits: c.total_visits,
    lastVisit: c.last_visit_date ?? "No visits yet",
    notes: c.notes,
    history: c.history.map((h) => ({
      bookingId: h.reference_code,
      service: h.service,
      date: h.date,
      status: h.status,
    })),
  };
}

function mapStaff(
  s: ApiStylist,
  appts: AdminAppointment[]
): AdminStaff {
  const assigned = appts.filter(
    (a) => a.stylist === s.name && a.status !== "Cancelled"
  ).length;
  return {
    id: s.id,
    name: s.name,
    role: s.role,
    specialization: s.specialization,
    experience: s.experience,
    workingHours: s.working_hours,
    availability: s.availability,
    active: s.active,
    assignedAppointments: assigned,
    image: s.image,
    imageAlt: s.image_alt || s.name,
  };
}

function mapService(s: ApiService): AdminServiceItem {
  return {
    id: s.id,
    name: s.title,
    description: s.description,
    category: s.category,
    price: s.price_label,
    duration: s.duration_label,
    image: s.image,
    available: s.available,
  };
}

function mapCombo(c: ApiCombo): AdminComboItem {
  return {
    id: c.id,
    name: c.title,
    description: c.description,
    category: c.audience,
    price: c.price_label,
    duration: c.duration_label,
    image: c.image,
    includes: c.includes,
    available: c.available,
  };
}

function mapGallery(g: ApiGalleryItem): AdminGalleryItem {
  return {
    id: g.id,
    title: g.title,
    category: g.category,
    image: g.image,
    visible: g.visible,
  };
}

function mapReview(r: ApiReview): AdminReviewItem {
  return {
    id: r.id,
    customerName: r.customer_name,
    service: r.service,
    rating: r.rating,
    comment: r.comment,
    dateLabel: r.date_label,
    status: r.status,
  };
}

function mapSettings(s: ApiSalonSettings): SalonSettingsDemo {
  return {
    salonName: s.salon_name,
    tagline: s.tagline,
    subtitle: s.subtitle,
    address: s.address,
    phone1: s.phone_1,
    phone2: s.phone_2,
    openingHoursNote: s.opening_hours_note,
    onlineBookingPreview: s.online_booking_enabled,
  };
}

export default function AdminDashboardClient() {
  const [token, setToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<ApiAdminUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [section, setSection] = useState<AdminSectionId>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [dashboard, setDashboard] = useState<ApiDashboardSummary | null>(null);
  const [appointments, setAppointments] = useState<AdminAppointment[]>(INITIAL_APPOINTMENTS);
  const [customers, setCustomers] = useState<AdminCustomer[]>(INITIAL_CUSTOMERS);
  const [staff, setStaff] = useState<AdminStaff[]>(INITIAL_STAFF);
  const [services, setServices] = useState<AdminServiceItem[]>(INITIAL_SERVICES);
  const [combos, setCombos] = useState<AdminComboItem[]>(INITIAL_COMBOS);
  const [gallery, setGallery] = useState<AdminGalleryItem[]>(INITIAL_GALLERY);
  const [reviews, setReviews] = useState<AdminReviewItem[]>(INITIAL_REVIEWS);
  const [settings, setSettings] = useState<SalonSettingsDemo>(INITIAL_SETTINGS);
  const [activity, setActivity] = useState<ActivityLogItem[]>(INITIAL_ACTIVITY);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast((curr) => (curr === message ? null : curr)), 3400);
  }, []);

  const loadAllAdminData = useCallback(async (authToken: string) => {
    const [
      dashRes,
      apptsRes,
      custRes,
      staffRes,
      servicesRes,
      combosRes,
      galleryRes,
      reviewsRes,
      settingsRes,
    ] = await Promise.all([
      fetchAdminDashboard(authToken),
      fetchAdminAppointments(authToken),
      fetchAdminCustomers(authToken),
      fetchAdminStaff(authToken),
      fetchAdminServices(authToken),
      fetchAdminCombos(authToken),
      fetchAdminGallery(authToken),
      fetchAdminReviews(authToken),
      fetchAdminSettings(authToken),
    ]);

    const mappedAppts = apptsRes.map(mapBooking);
    setDashboard(dashRes);
    setAppointments(mappedAppts);
    setCustomers(custRes.map(mapCustomer));
    setStaff(staffRes.map((s) => mapStaff(s, mappedAppts)));
    setServices(servicesRes.map(mapService));
    setCombos(combosRes.map(mapCombo));
    setGallery(galleryRes.map(mapGallery));
    setReviews(reviewsRes.map(mapReview));
    setSettings(mapSettings(settingsRes));
    setActivity(
      dashRes.recent_activity.map((item) => ({
        id: item.id,
        message: item.message,
        kind: item.kind,
        timestamp: new Date(item.created_at).toLocaleString("en-IN", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        }),
      }))
    );
  }, []);

  const refreshDashboard = useCallback(
    async (authToken: string) => {
      const dashRes = await fetchAdminDashboard(authToken);
      setDashboard(dashRes);
      setActivity(
        dashRes.recent_activity.map((item) => ({
          id: item.id,
          message: item.message,
          kind: item.kind,
          timestamp: new Date(item.created_at).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          }),
        }))
      );
    },
    []
  );

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const stored = window.sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
      if (!stored) {
        if (active) setAuthChecking(false);
        return;
      }
      try {
        const user = await fetchCurrentAdmin(stored);
        if (!active) return;
        setToken(stored);
        setAdminUser(user);
        await loadAllAdminData(stored);
      } catch {
        if (!active) return;
        window.sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
        setToken(null);
        setAdminUser(null);
      } finally {
        if (active) setAuthChecking(false);
      }
    }

    void restoreSession();
    return () => {
      active = false;
    };
  }, [loadAllAdminData]);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await loginAdmin(loginEmail.trim(), loginPassword);
      window.sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, res.access_token);
      setToken(res.access_token);
      setAdminUser(res.user);
      await loadAllAdminData(res.access_token);
      setLoginPassword("");
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Unable to connect to the backend API server.";
      setLoginError(msg);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
    setToken(null);
    setAdminUser(null);
    setDashboard(null);
  };

  const handleError = (err: unknown) => {
    const message =
      err instanceof ApiError ? err.message : "Action failed. Check backend server.";
    showToast(message);
  };

  const activeNav = ADMIN_NAV_ITEMS.find((item) => item.id === section);

  const handleUpdateApptStatus = async (id: string, status: AppointmentStatus) => {
    if (!token) return;
    const target = appointments.find((a) => a.id === id);
    const apiId = target?.backendId ?? id;
    try {
      const updated = await updateAdminAppointment(token, apiId, { status });
      const mapped = mapBooking(updated);
      setAppointments((prev) => prev.map((a) => (a.id === id ? mapped : a)));
      showToast(`${id} marked ${status}.`);
      const [custRes] = await Promise.all([
        fetchAdminCustomers(token),
        refreshDashboard(token),
      ]);
      setCustomers(custRes.map(mapCustomer));
    } catch (err) {
      handleError(err);
    }
  };

  const handleRescheduleAppt = async (id: string, date: string, time: string) => {
    if (!token) return;
    const target = appointments.find((a) => a.id === id);
    const apiId = target?.backendId ?? id;
    const slotId = TIME_TO_SLOT_ID[time];
    if (!slotId) {
      showToast("Invalid time slot selected.");
      return;
    }
    try {
      const updated = await updateAdminAppointment(token, apiId, {
        date,
        time_slot_id: slotId,
        status: "Confirmed",
      });
      const mapped = mapBooking(updated);
      setAppointments((prev) => prev.map((a) => (a.id === id ? mapped : a)));
      showToast(`${id} rescheduled to ${date} • ${time}.`);
      await refreshDashboard(token);
    } catch (err) {
      handleError(err);
    }
  };

  const handleUpdateCustomerNotes = async (id: string, notes: string) => {
    if (!token) return;
    try {
      const updated = await updateAdminCustomer(token, id, { notes });
      const mapped = mapCustomer(updated);
      setCustomers((prev) => prev.map((c) => (c.id === id ? mapped : c)));
      showToast("Customer notes saved.");
    } catch (err) {
      handleError(err);
    }
  };

  const handleToggleStaffActive = async (id: string) => {
    if (!token) return;
    const target = staff.find((s) => s.id === id);
    if (!target) return;
    try {
      const updated = await updateAdminStaff(token, id, { active: !target.active });
      const mapped = mapStaff(updated, appointments);
      setStaff((prev) => prev.map((s) => (s.id === id ? mapped : s)));
      showToast(`${mapped.name} marked ${mapped.active ? "Active" : "Inactive"}.`);
      await refreshDashboard(token);
    } catch (err) {
      handleError(err);
    }
  };

  const handleChangeStaffAvailability = async (
    id: string,
    availability: "Available" | "Busy" | "On Leave"
  ) => {
    if (!token) return;
    try {
      const updated = await updateAdminStaff(token, id, { availability });
      const mapped = mapStaff(updated, appointments);
      setStaff((prev) => prev.map((s) => (s.id === id ? mapped : s)));
      showToast(`${mapped.name} availability set to ${availability}.`);
    } catch (err) {
      handleError(err);
    }
  };

  const handleSaveService = async (item: AdminServiceItem, isNew: boolean) => {
    if (!token) return;
    try {
      const payload = {
        title: item.name,
        description: item.description,
        category: item.category,
        price_label: item.price,
        price_amount: parsePriceAmount(item.price),
        duration_label: item.duration,
        image: item.image,
        available: item.available,
      };
      const saved = isNew
        ? await createAdminService(token, { id: item.id, ...payload })
        : await updateAdminService(token, item.id, payload);
      const mapped = mapService(saved);
      setServices((prev) =>
        isNew ? [mapped, ...prev] : prev.map((s) => (s.id === mapped.id ? mapped : s))
      );
      showToast(`Service "${mapped.name}" ${isNew ? "added" : "updated"}.`);
      await refreshDashboard(token);
    } catch (err) {
      handleError(err);
    }
  };

  const handleSaveCombo = async (item: AdminComboItem, isNew: boolean) => {
    if (!token) return;
    try {
      const payload = {
        title: item.name,
        description: item.description,
        audience: item.category,
        price_label: item.price,
        price_amount: parsePriceAmount(item.price),
        duration_label: item.duration,
        image: item.image,
        includes: item.includes,
        available: item.available,
      };
      const saved = isNew
        ? await createAdminCombo(token, { id: item.id, ...payload })
        : await updateAdminCombo(token, item.id, payload);
      const mapped = mapCombo(saved);
      setCombos((prev) =>
        isNew ? [mapped, ...prev] : prev.map((c) => (c.id === mapped.id ? mapped : c))
      );
      showToast(`Combo "${mapped.name}" ${isNew ? "added" : "updated"}.`);
      await refreshDashboard(token);
    } catch (err) {
      handleError(err);
    }
  };

  const handleAddGallery = async (item: AdminGalleryItem) => {
    if (!token) return;
    try {
      const saved = await createAdminGalleryItem(token, {
        id: item.id,
        title: item.title,
        category: item.category,
        image: item.image,
        image_alt: item.title,
        visible: item.visible,
      });
      const mapped = mapGallery(saved);
      setGallery((prev) => [mapped, ...prev]);
      showToast(`Gallery item "${mapped.title}" added.`);
    } catch (err) {
      handleError(err);
    }
  };

  const handleModerateReview = async (id: string, status: ReviewModerationStatus) => {
    if (!token) return;
    try {
      const updated = await moderateAdminReview(token, id, status);
      const mapped = mapReview(updated);
      setReviews((prev) => prev.map((r) => (r.id === id ? mapped : r)));
      showToast(`Review marked ${status}.`);
      await refreshDashboard(token);
    } catch (err) {
      handleError(err);
    }
  };

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian text-sm text-sand">
        Verifying admin session...
      </div>
    );
  }

  if (!token || !adminUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian px-5 text-cream">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md space-y-6 rounded-3xl border border-gold/30 bg-obsidian-soft p-8 shadow-[var(--shadow-elevated)]"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/55 bg-obsidian text-gold">
              <ScissorsIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">
                Unicuts Salon
              </p>
              <h1 className="font-serif text-3xl text-cream">Admin Sign In</h1>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-sand">
            Sign in with your salon admin credentials to manage appointments,
            catalog items, reviews, and live analytics.
          </p>

          {loginError && (
            <p
              role="alert"
              className="rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-3 text-xs text-red-200"
            >
              {loginError}
            </p>
          )}

          <div className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@unicuts.local"
                className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-3 text-sm text-cream placeholder:text-sand/50 focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-sand"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-charcoal-border bg-obsidian px-4 py-3 text-sm text-cream placeholder:text-sand/50 focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loggingIn}
            className="btn-cta-gold w-full cursor-pointer rounded-full bg-gold px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian hover:bg-gold-light disabled:opacity-60"
          >
            {loggingIn ? "Signing In..." : "Sign In to Admin"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-obsidian text-cream">
      <AdminSidebar
        activeSection={section}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onSelect={setSection}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-30 border-b border-gold/15 bg-obsidian/92 backdrop-blur-md">
          <div className="flex h-20 items-center justify-between gap-4 px-5 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open admin navigation"
                className="glass-chip flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-cream hover:text-gold lg:hidden"
              >
                <MenuIcon className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">
                  Unicuts Salon • Live Admin
                </p>
                <h1 className="truncate font-serif text-2xl text-cream sm:text-3xl">
                  {activeNav?.label ?? "Dashboard"}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="glass-tinted hidden shrink-0 rounded-full px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-light sm:inline-flex">
                {adminUser.full_name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="glass-chip cursor-pointer rounded-full border-charcoal-border px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-sand transition-colors hover:border-gold/55 hover:text-cream"
              >
                Sign Out
              </button>
            </div>
          </div>
        </header>

        {/* Main View Area */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-7 sm:px-8 sm:py-9">
          {section === "dashboard" && (
            <AdminOverview
              appointments={appointments}
              customers={customers}
              staff={staff}
              activity={activity}
              dashboard={dashboard}
              onNavigate={setSection}
            />
          )}

          {section === "appointments" && (
            <AppointmentsManager
              appointments={appointments}
              onUpdateStatus={handleUpdateApptStatus}
              onReschedule={handleRescheduleAppt}
            />
          )}

          {section === "customers" && (
            <CustomersManager
              customers={customers}
              onUpdateNotes={handleUpdateCustomerNotes}
            />
          )}

          {section === "staff" && (
            <StaffManager
              staff={staff}
              onCreateStaff={async (item) => {
                try {
                  const created = await createAdminStaff(token, {
                    id: item.id,
                    name: item.name,
                    role: item.role,
                    specialization: item.specialization,
                    experience: item.experience,
                    working_hours: item.workingHours,
                    image: item.image,
                    image_alt: `${item.name}, ${item.role}`,
                    is_demo: false,
                  });
                  const mapped = mapStaff(created, appointments);
                  setStaff((prev) => [...prev, mapped]);
                  showToast(`Added stylist ${mapped.name}.`);
                  await refreshDashboard(token);
                } catch (err) {
                  handleError(err);
                }
              }}
              onDeleteStaff={async (id) => {
                try {
                  await deleteAdminStaff(token, id);
                  setStaff((prev) => prev.filter((s) => s.id !== id));
                  showToast("Stylist removed.");
                  await refreshDashboard(token);
                } catch (err) {
                  handleError(err);
                }
              }}
              onToggleActive={handleToggleStaffActive}
              onChangeAvailability={handleChangeStaffAvailability}
            />
          )}

          {section === "services" && (
            <CatalogManager
              mode="services"
              items={services}
              onSave={(item, isNew) =>
                handleSaveService(item as AdminServiceItem, isNew)
              }
              onDelete={async (id) => {
                try {
                  await deleteAdminService(token, id);
                  setServices((prev) => prev.filter((s) => s.id !== id));
                  showToast("Service deleted.");
                } catch (err) {
                  handleError(err);
                }
              }}
              onToggleAvailable={async (id) => {
                const target = services.find((s) => s.id === id);
                if (!target) return;
                try {
                  const updated = await updateAdminService(token, id, {
                    available: !target.available,
                  });
                  const mapped = mapService(updated);
                  setServices((prev) => prev.map((s) => (s.id === id ? mapped : s)));
                  showToast(`Service availability updated.`);
                } catch (err) {
                  handleError(err);
                }
              }}
            />
          )}

          {section === "combos" && (
            <CatalogManager
              mode="combos"
              items={combos}
              onSave={(item, isNew) =>
                handleSaveCombo(
                  {
                    ...(item as AdminComboItem),
                    includes: item.includes ?? [],
                  },
                  isNew
                )
              }
              onDelete={async (id) => {
                try {
                  await deleteAdminCombo(token, id);
                  setCombos((prev) => prev.filter((c) => c.id !== id));
                  showToast("Combo offer deleted.");
                } catch (err) {
                  handleError(err);
                }
              }}
              onToggleAvailable={async (id) => {
                const target = combos.find((c) => c.id === id);
                if (!target) return;
                try {
                  const updated = await updateAdminCombo(token, id, {
                    available: !target.available,
                  });
                  const mapped = mapCombo(updated);
                  setCombos((prev) => prev.map((c) => (c.id === id ? mapped : c)));
                  showToast("Combo availability updated.");
                } catch (err) {
                  handleError(err);
                }
              }}
            />
          )}

          {section === "gallery" && (
            <GalleryManager
              items={gallery}
              onAdd={handleAddGallery}
              onToggleVisible={async (id) => {
                const target = gallery.find((g) => g.id === id);
                if (!target) return;
                try {
                  const updated = await updateAdminGalleryItem(token, id, {
                    visible: !target.visible,
                  });
                  const mapped = mapGallery(updated);
                  setGallery((prev) => prev.map((g) => (g.id === id ? mapped : g)));
                  showToast("Gallery visibility updated.");
                } catch (err) {
                  handleError(err);
                }
              }}
              onDelete={async (id) => {
                try {
                  await deleteAdminGalleryItem(token, id);
                  setGallery((prev) => prev.filter((g) => g.id !== id));
                  showToast("Gallery item deleted.");
                } catch (err) {
                  handleError(err);
                }
              }}
            />
          )}

          {section === "reviews" && (
            <ReviewsManager
              reviews={reviews}
              onSetStatus={handleModerateReview}
              onDelete={async (id) => {
                try {
                  await deleteAdminReview(token, id);
                  setReviews((prev) => prev.filter((r) => r.id !== id));
                  showToast("Review deleted.");
                } catch (err) {
                  handleError(err);
                }
              }}
            />
          )}

          {section === "revenue" && <RevenueView token={token} />}

          {section === "settings" && (
            <SettingsView
              key={`${settings.salonName}-${settings.onlineBookingPreview}-${settings.phone1}`}
              settings={settings}
              onSave={async (next) => {
                try {
                  const updated = await updateAdminSettings(token, {
                    salon_name: next.salonName,
                    tagline: next.tagline,
                    subtitle: next.subtitle,
                    address: next.address,
                    phone_1: next.phone1,
                    phone_2: next.phone2,
                    opening_hours_note: next.openingHoursNote,
                    online_booking_enabled: next.onlineBookingPreview,
                  });
                  setSettings(mapSettings(updated));
                  showToast("Salon settings saved.");
                  await refreshDashboard(token);
                } catch (err) {
                  handleError(err);
                }
              }}
            />
          )}
        </main>
      </div>

      {/* Floating Glass Action Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="glass-panel elevation-modal fixed bottom-5 right-5 z-50 rounded-xl border-gold/40 px-5 py-3 text-xs font-medium text-gold-light"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
