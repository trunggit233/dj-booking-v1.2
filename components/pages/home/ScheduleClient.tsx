"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { ScheduleEvent } from "@/types";
import {
  CATEGORY_META,
  SESSION_ORDER,
  STATUS_META,
  eventStatus,
  isPastDate,
  parseDMY,
  toDMY,
} from "@/lib/schedule";
import { cn } from "@/lib/utils";

type Filter = "ALL" | "DJ" | "RENTAL";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "ALL", label: "Tất cả lịch" },
  { key: "DJ", label: "Lịch diễn DJ" },
  { key: "RENTAL", label: "Thuê súng khói & bàn DJ" },
];

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

function sortEvents(a: ScheduleEvent, b: ScheduleEvent): number {
  const da = parseDMY(a.date).getTime();
  const db = parseDMY(b.date).getTime();
  if (da !== db) return da - db;
  return SESSION_ORDER.indexOf(a.session) - SESSION_ORDER.indexOf(b.session);
}

function EventCard({ event }: { event: ScheduleEvent }) {
  const meta = CATEGORY_META[event.category];
  const status = eventStatus(event);
  const statusClass = STATUS_META[status] ?? "bg-white/10 text-ink-faint";

  return (
    <div className="rounded-xl border border-line bg-surface-raised/40 p-4">
      <div className="flex items-start gap-3">
        <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", meta.dot)} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="truncate text-sm font-semibold text-ink">{event.event_type}</p>
            <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", statusClass)}>
              {status}
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            {event.session} · {meta.label}
          </p>
          <p className="mt-0.5 text-xs text-ink-faint">
            {event.location} · {event.date}
          </p>
        </div>
      </div>
    </div>
  );
}

function EmptyDayCard({ date }: { date: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface-raised/30 p-8 text-center">
      <Calendar className="h-8 w-8 text-ink-faint" />
      <p className="mt-3 text-sm text-ink">
        Ngày <span className="font-semibold">{date}</span> hiện đang trống lịch
      </p>
      <button
        type="button"
        onClick={() =>
          window.dispatchEvent(
            new CustomEvent("booking:prefill", { detail: { date } })
          )
        }
        className="mt-4 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition hover:bg-accent-strong"
      >
        Đặt lịch ngày này ngay
      </button>
    </div>
  );
}

export default function ScheduleClient({ events }: { events: ScheduleEvent[] }) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [showHistory, setShowHistory] = useState(false);
  const agendaRef = useRef<HTMLDivElement>(null);

  const todayStr = toDMY(new Date());

  const eventsByDate = useMemo(() => {
    const map: Record<string, { DJ: number; RENTAL: number }> = {};
    for (const e of events) {
      if (!map[e.date]) map[e.date] = { DJ: 0, RENTAL: 0 };
      map[e.date][e.category] += 1;
    }
    return map;
  }, [events]);

  const filteredEvents = useMemo(
    () => events.filter((e) => filter === "ALL" || e.category === filter),
    [events, filter]
  );

  const upcoming = useMemo(
    () => filteredEvents.filter((e) => !isPastDate(e.date)).sort(sortEvents),
    [filteredEvents]
  );

  const past = useMemo(
    () => filteredEvents.filter((e) => isPastDate(e.date)).sort(sortEvents),
    [filteredEvents]
  );

  const selectedEvents = useMemo(() => {
    if (!selectedDate) return [];
    return filteredEvents.filter((e) => e.date === selectedDate).sort(sortEvents);
  }, [filteredEvents, selectedDate]);

  const days = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // 0 = Thứ 2
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (Date | null)[] = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [cursor]);

  useEffect(() => {
    if (selectedDate && agendaRef.current) {
      agendaRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [selectedDate]);

  const prevMonth = () =>
    setCursor((c) => new Date(c.getFullYear(), c.getMonth() - 1, 1));
  const nextMonth = () =>
    setCursor((c) => new Date(c.getFullYear(), c.getMonth() + 1, 1));
  const toggleDay = (dateStr: string) =>
    setSelectedDate((prev) => (prev === dateStr ? null : dateStr));

  return (
    <section id="schedule" className="py-16 sm:py-20">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl">
         
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Kiểm tra lịch trống của DJ TUZEN
          </h2>
          <p className="mt-3 text-sm text-ink-muted">
            Chọn một ngày để xem chi tiết lịch diễn và tình trạng thuê thiết bị. Lịch được đồng bộ tự động từ Google Sheet.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-medium transition",
                filter === f.key
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-line bg-surface text-ink-muted hover:bg-surface-raised"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={prevMonth}
                aria-label="Tháng trước"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink transition hover:bg-surface-raised"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <p className="text-sm font-semibold text-ink sm:text-base">
                Tháng {cursor.getMonth() + 1}, {cursor.getFullYear()}
              </p>
              <button
                type="button"
                onClick={nextMonth}
                aria-label="Tháng sau"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink transition hover:bg-surface-raised"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS.map((w) => (
                <span key={w} className="py-1 text-xs font-semibold text-ink-faint">
                  {w}
                </span>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-1">
              {days.map((day, i) => {
                if (!day) return <div key={`blank-${i}`} />;

                const dateStr = toDMY(day);
                const meta = eventsByDate[dateStr];
                const isPast = isPastDate(dateStr);
                const isToday = dateStr === todayStr;
                const isSelected = selectedDate === dateStr;

                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => toggleDay(dateStr)}
                    aria-label={`Ngày ${dateStr}`}
                    className={cn(
                      "flex flex-col items-center justify-center rounded-lg py-2 transition",
                      isPast ? "opacity-40" : "hover:bg-surface-raised",
                      isSelected && "bg-accent/15 ring-1 ring-accent"
                    )}
                  >
                    <span className={cn("text-sm font-medium", isToday ? "text-accent" : "text-ink")}>
                      {day.getDate()}
                    </span>
                    <span className="mt-1 flex h-1.5 items-center gap-1">
                      {meta?.DJ ? (
                        <span className={cn("h-1.5 w-1.5 rounded-full", CATEGORY_META.DJ.dot)} />
                      ) : null}
                      {meta?.RENTAL ? (
                        <span className={cn("h-1.5 w-1.5 rounded-full", CATEGORY_META.RENTAL.dot)} />
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-4 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className={cn("h-2 w-2 rounded-full", CATEGORY_META.DJ.dot)} /> Lịch diễn DJ
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className={cn("h-2 w-2 rounded-full", CATEGORY_META.RENTAL.dot)} /> Thuê súng khói & bàn DJ
              </span>
            </div>
          </div>

          <div ref={agendaRef} className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-ink">
                {selectedDate ? `Lịch ngày ${selectedDate}` : "Lịch sắp tới"}
              </h3>
              {selectedDate && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(null)}
                  className="text-sm font-medium text-accent transition hover:text-accent-strong"
                >
                  Xóa lọc
                </button>
              )}
            </div>

            <div className="mt-4 space-y-3">
              {selectedDate ? (
                selectedEvents.length > 0 ? (
                  selectedEvents.map((e, i) => (
                    <EventCard key={`${e.date}-${e.session}-${i}`} event={e} />
                  ))
                ) : (
                  <EmptyDayCard date={selectedDate} />
                )
              ) : (
                <>
                  {upcoming.length > 0 ? (
                    upcoming.map((e, i) => (
                      <EventCard key={`${e.date}-${e.session}-${i}`} event={e} />
                    ))
                  ) : (
                    <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-ink-muted">
                      Chưa có lịch sắp tới cho bộ lọc này.
                    </p>
                  )}

                  {past.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowHistory((v) => !v)}
                      className="w-full rounded-xl border border-line bg-surface-raised/40 px-4 py-3 text-sm font-medium text-ink-muted transition hover:bg-surface-raised"
                    >
                      {showHistory ? "Ẩn lịch sử đã diễn" : `Xem lịch sử đã diễn (${past.length})`}
                    </button>
                  )}

                  {showHistory &&
                    past.map((e, i) => (
                      <EventCard key={`${e.date}-${e.session}-${i}`} event={e} />
                    ))}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
