"use client";

import { useCallback, useEffect, useState } from "react";
import { NO_PREFERENCE_STYLIST_ID } from "@/data/salonData";
import { ApiError, fetchPublicCatalog, type ApiSalonSettings } from "@/lib/apiClient";
import {
  findBookingItem,
  getBookingItems,
  getDemoStylists,
  getDemoTimeSlots,
  getLiveTimeSlots,
  mapApiComboToBookingOption,
  mapApiServiceToBookingOption,
  mapApiStylistToProfile,
  submitBooking,
  validateCustomerDetails,
} from "@/lib/bookingService";
import type {
  BookingConfirmation,
  BookingDraft,
  BookingItemOption,
  BookingStepNumber,
  BookingValidationErrors,
  CustomerDetails,
  StylistProfile,
  TimeSlot,
} from "@/types/booking";

interface UseBookingFlowOptions {
  initialKind?: string | null;
  initialId?: string | null;
}

const EMPTY_CUSTOMER: CustomerDetails = {
  fullName: "",
  mobile: "",
  email: "",
  notes: "",
};

/*
 * Encapsulates multi-step booking state, live backend catalog/slot sync,
 * validation, and booking submission.
 */
export function useBookingFlow({
  initialKind = null,
  initialId = null,
}: UseBookingFlowOptions = {}) {
  const initialCatalog = getBookingItems();
  const [combos, setCombos] = useState<BookingItemOption[]>(initialCatalog.combos);
  const [services, setServices] = useState<BookingItemOption[]>(initialCatalog.services);
  const [stylists, setStylists] = useState<StylistProfile[]>(() => getDemoStylists());
  const [settings, setSettings] = useState<ApiSalonSettings | null>(null);

  const [step, setStep] = useState<BookingStepNumber>(1);
  const [draft, setDraft] = useState<BookingDraft>(() => ({
    selectedItem: findBookingItem(initialKind, initialId),
    stylistId: NO_PREFERENCE_STYLIST_ID,
    date: "",
    timeSlotId: "",
    customer: EMPTY_CUSTOMER,
  }));
  const [errors, setErrors] = useState<BookingValidationErrors>({});
  const [liveSlots, setLiveSlots] = useState<TimeSlot[]>(() => getDemoTimeSlots(""));
  const [loadedSlotKey, setLoadedSlotKey] = useState<string>("");
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const slotRequestKey = draft.date ? `${draft.date}|${draft.stylistId}` : "";
  const timeSlots = draft.date ? liveSlots : getDemoTimeSlots("");
  const isLoadingSlots = Boolean(slotRequestKey) && loadedSlotKey !== slotRequestKey;

  // Sync catalog (combos, services, stylists) from FastAPI on mount.
  useEffect(() => {
    let active = true;
    fetchPublicCatalog()
      .then((catalog) => {
        if (!active) return;
        setSettings(catalog.settings);
        const liveCombos = catalog.combos.map(mapApiComboToBookingOption);
        const liveServices = catalog.services.map(mapApiServiceToBookingOption);
        const liveStylists = catalog.stylists.map(mapApiStylistToProfile);
        setCombos(liveCombos);
        setServices(liveServices);
        setStylists(liveStylists);

        if (initialId) {
          const combined = [...liveCombos, ...liveServices];
          const matched =
            initialKind === "service" || initialKind === "combo"
              ? combined.find(
                  (item) => item.kind === initialKind && item.id === initialId
                )
              : combined.find((item) => item.id === initialId);
          if (matched) {
            setDraft((prev) => ({ ...prev, selectedItem: matched }));
          }
        }
      })
      .catch(() => {
        // Keep initial local fallback catalog if backend is offline.
      });

    return () => {
      active = false;
    };
  }, [initialId, initialKind]);

  // Fetch real-time slot availability whenever date or stylist changes.
  useEffect(() => {
    if (!draft.date) return;

    const currentKey = `${draft.date}|${draft.stylistId}`;
    let active = true;
    getLiveTimeSlots(draft.date, draft.stylistId)
      .then((fetchedSlots) => {
        if (!active) return;
        setLiveSlots(fetchedSlots);
        setDraft((prev) => {
          const stillAvailable = fetchedSlots.some(
            (slot) => slot.id === prev.timeSlotId && slot.available
          );
          return stillAvailable ? prev : { ...prev, timeSlotId: "" };
        });
      })
      .catch(() => {
        if (!active) return;
        setLiveSlots(getDemoTimeSlots(draft.date));
      })
      .finally(() => {
        if (active) setLoadedSlotKey(currentKey);
      });

    return () => {
      active = false;
    };
  }, [draft.date, draft.stylistId]);

  const selectItem = useCallback((item: BookingItemOption) => {
    setDraft((prev) => ({ ...prev, selectedItem: item }));
    setErrors((prev) => ({ ...prev, service: undefined, submit: undefined }));
  }, []);

  const selectStylist = useCallback((stylistId: string) => {
    setDraft((prev) => ({ ...prev, stylistId }));
    setErrors((prev) => ({ ...prev, stylist: undefined, submit: undefined }));
  }, []);

  const selectDate = useCallback((isoDate: string) => {
    setDraft((prev) => ({
      ...prev,
      date: isoDate,
      timeSlotId: "",
    }));
    setErrors((prev) => ({ ...prev, dateTime: undefined, submit: undefined }));
  }, []);

  const selectTimeSlot = useCallback((timeSlotId: string) => {
    setDraft((prev) => ({ ...prev, timeSlotId }));
    setErrors((prev) => ({ ...prev, dateTime: undefined, submit: undefined }));
  }, []);

  const updateCustomer = useCallback(
    <K extends keyof CustomerDetails>(field: K, value: CustomerDetails[K]) => {
      setDraft((prev) => ({
        ...prev,
        customer: { ...prev.customer, [field]: value },
      }));
      if (field === "fullName" || field === "mobile" || field === "email") {
        setErrors((prev) => ({ ...prev, [field]: undefined, submit: undefined }));
      }
    },
    []
  );

  const validateCurrentStep = useCallback(
    (targetStep: BookingStepNumber): boolean => {
      if (targetStep === 1 && !draft.selectedItem) {
        setErrors({ service: "Please choose a service or combo package to continue." });
        return false;
      }

      if (targetStep === 3) {
        if (!draft.date) {
          setErrors({ dateTime: "Please select a preferred date on the calendar." });
          return false;
        }
        const chosen = timeSlots.find((s) => s.id === draft.timeSlotId);
        if (!chosen || !chosen.available) {
          setErrors({ dateTime: "Please select an available time slot." });
          return false;
        }
      }

      if (targetStep === 4) {
        const customerErrors = validateCustomerDetails(draft.customer);
        if (Object.keys(customerErrors).length > 0) {
          setErrors(customerErrors);
          return false;
        }
      }

      setErrors({});
      return true;
    },
    [draft, timeSlots]
  );

  const nextStep = useCallback(() => {
    if (!validateCurrentStep(step)) return;
    setStep((prev) => (prev < 5 ? ((prev + 1) as BookingStepNumber) : prev));
  }, [step, validateCurrentStep]);

  const prevStep = useCallback(() => {
    setErrors({});
    setStep((prev) => (prev > 1 ? ((prev - 1) as BookingStepNumber) : prev));
  }, []);

  const goToStep = useCallback(
    (target: BookingStepNumber) => {
      if (target === 6) return;
      if (target < step) {
        setErrors({});
        setStep(target);
      }
    },
    [step]
  );

  const confirmPreview = useCallback(async () => {
    if (!validateCurrentStep(1)) {
      setStep(1);
      return;
    }
    if (!validateCurrentStep(3)) {
      setStep(3);
      return;
    }
    if (!validateCurrentStep(4)) {
      setStep(4);
      return;
    }

    setIsSubmitting(true);
    setErrors((prev) => ({ ...prev, submit: undefined }));
    try {
      const result = await submitBooking(draft);
      setConfirmation(result);
      setStep(6);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
          ? err.message
          : "Could not reach the booking server. Please try again or call the salon.";
      setErrors((prev) => ({ ...prev, submit: message }));
    } finally {
      setIsSubmitting(false);
    }
  }, [draft, validateCurrentStep]);

  const resetBooking = useCallback(() => {
    setDraft({
      selectedItem: null,
      stylistId: NO_PREFERENCE_STYLIST_ID,
      date: "",
      timeSlotId: "",
      customer: EMPTY_CUSTOMER,
    });
    setErrors({});
    setConfirmation(null);
    setStep(1);
  }, []);

  return {
    step,
    draft,
    errors,
    combos,
    services,
    stylists,
    settings,
    timeSlots,
    isLoadingSlots,
    confirmation,
    isSubmitting,
    selectItem,
    selectStylist,
    selectDate,
    selectTimeSlot,
    updateCustomer,
    nextStep,
    prevStep,
    goToStep,
    confirmPreview,
    resetBooking,
  };
}
