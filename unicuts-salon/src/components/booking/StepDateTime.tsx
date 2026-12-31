"use client";

import { useMemo, useState } from "react";
import { formatReadableDate, toLocalIsoDate } from "@/lib/bookingService";
import type { SlotPeriod, TimeSlot } from "@/types/booking";
import { ChevronLeftIcon, ChevronRightIcon, ClockIcon } from "@/components/Icons";

interface StepDateTimeProps {
  selectedDate: string;
  selectedTimeSlotId: string;
  timeSlots: TimeSlot[];
  isLoadingSlots?: boolean;
  error?: string;
  onSelectDate: (isoDate: string) => void;
  onSelectTimeSlot: (slotId: string) => void;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PERIODS: SlotPeriod[] = ["Morning", "Afternoon", "Evening"];

function getTodayAtMidnight(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export default function StepDateTime({
  selectedDate,
  selectedTimeSlotId,
  timeSlots,
  isLoadingSlots = false,
  error,
  onSelectDate,
  onSelectTimeSlot,
}: StepDateTimeProps) {
  const today = useMemo(() => getTodayAtMidnight(), []);
  const todayIso = useMemo(() => toLocalIsoDate(today), [today]);

  const [viewMonth, setViewMonth] = useState(() => {
    if (selectedDate) {
      const [y, m] = selectedDate.split("-").map(Number);
      if (y && m) return new Date(y, m - 1, 1);
    }
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const canGoPrevMonth =
    viewMonth.getFullYear() > today.getFullYear() ||
    (viewMonth.getFullYear() === today.getFullYear() &&
      viewMonth.getMonth() > today.getMonth());

  const monthLabel = viewMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const calendarCells = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ iso: string; day: number; disabled: boolean } | null> =
      [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);

    for (let d = 1; d <= daysInMonth; d++) {
      const cellDate = new Date(year, month, d);
      const iso = toLocalIsoDate(cellDate);
      cells.push({ iso, day: d, disabled: cellDate < today });
    }
    return cells;
  }, [viewMonth, today]);

  const goPrevMonth = () => {
    if (!canGoPrevMonth) return;
    setViewMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  };

  const goNextMonth = () => {
    setViewMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">
          Step 3 of 6
        </p>
        <h2 className="mt-2 font-serif text-3xl text-cream sm:text-4xl">
          Select Date &amp; Time
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-sand">
          Choose any upcoming date and a convenient available slot.
        </p>
      </div>

      {/* Live Availability Notice */}
      <div className="rounded-xl border border-gold/25 bg-gold/8 px-4 py-3 text-xs text-gold-light">
        <strong>Live Slot Check:</strong>{" "}
        {isLoadingSlots
          ? "Checking live slot availability..."
          : "Choose any open slot for your selected date and stylist."}
      </div>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Calendar Picker */}
        <div className="rounded-2xl border border-charcoal-border bg-obsidian-soft p-5 shadow-[var(--shadow-card)] sm:p-6 lg:col-span-6">
          <div className="mb-5 flex items-center justify-between">
            <button
              type="button"
              onClick={goPrevMonth}
              disabled={!canGoPrevMonth}
              aria-label="Previous month"
              className="glass-chip flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-cream transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeftIcon className="h-4 w-4" />
            </button>

            <h3 className="font-serif text-2xl text-cream">{monthLabel}</h3>

            <button
              type="button"
              onClick={goNextMonth}
              aria-label="Next month"
              className="glass-chip flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-cream transition-colors hover:border-gold hover:text-gold"
            >
              <ChevronRightIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-sand/75">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-2">
                {day}
              </div>
            ))}
          </div>

          <div
            role="grid"
            aria-label={`Calendar for ${monthLabel}`}
            className="mt-1 grid grid-cols-7 gap-1.5"
          >
            {calendarCells.map((cell, index) => {
              if (!cell) {
                return <div key={`empty-${index}`} aria-hidden="true" />;
              }

              const isSelected = selectedDate === cell.iso;
              const isToday = cell.iso === todayIso;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={cell.disabled}
                  aria-pressed={isSelected}
                  aria-label={formatReadableDate(cell.iso)}
                  onClick={() => onSelectDate(cell.iso)}
                  className={`relative flex aspect-square cursor-pointer items-center justify-center rounded-xl text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    isSelected
                      ? "bg-gold font-semibold text-obsidian shadow-[var(--shadow-gold)]"
                      : cell.disabled
                      ? "cursor-not-allowed text-sand/25 line-through"
                      : "text-cream hover:bg-gold/15 hover:text-gold-light"
                  } ${
                    isToday && !isSelected
                      ? "border border-gold/45 text-gold-light"
                      : ""
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Slots */}
        <div className="flex flex-col justify-between rounded-2xl border border-charcoal-border bg-obsidian-soft p-5 shadow-[var(--shadow-card)] sm:p-6 lg:col-span-6">
          <div>
            <div className="flex items-center justify-between gap-3 border-b border-charcoal-border pb-4">
              <div className="flex items-center gap-2">
                <ClockIcon className="h-4 w-4 text-gold" />
                <h3 className="font-serif text-2xl text-cream">
                  Available Time Slots
                </h3>
              </div>
              {selectedDate && (
                <span className="text-[11px] font-medium text-gold-light">
                  {formatReadableDate(selectedDate)}
                </span>
              )}
            </div>

            {!selectedDate ? (
              <div className="flex min-h-[220px] items-center justify-center px-4 text-center text-sm text-sand">
                Select a date on the calendar to view demo time slots.
              </div>
            ) : (
              <div className="mt-5 space-y-5">
                {PERIODS.map((period) => {
                  const group = timeSlots.filter((s) => s.period === period);
                  return (
                    <div key={period}>
                      <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold/90">
                        {period}
                      </p>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {group.map((slot) => {
                          const isSelected = selectedTimeSlotId === slot.id;
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              disabled={!slot.available}
                              aria-pressed={isSelected}
                              onClick={() => onSelectTimeSlot(slot.id)}
                              className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                                isSelected
                                  ? "border-gold bg-gold text-obsidian shadow-[var(--shadow-gold)]"
                                  : slot.available
                                  ? "glass-chip cursor-pointer text-cream hover:border-gold/70 hover:text-gold-light"
                                  : "cursor-not-allowed border-charcoal-border bg-obsidian/50 text-sand/35 line-through"
                              }`}
                            >
                              {slot.time}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Slot Legend */}
          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-charcoal-border pt-4 text-[11px] text-sand">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-gold" />
              Selected
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-cream/35 bg-charcoal" />
              Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-charcoal-border/60" />
              Unavailable
            </span>
          </div>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-3 text-xs text-red-200"
        >
          {error}
        </p>
      )}
    </div>
  );
}
