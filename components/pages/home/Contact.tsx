"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Calendar, Check, Gift, Loader2, PartyPopper, Send } from "lucide-react";
import { siteConfig } from "@/config/site";
import { BOOKING_EVENT_TYPES, type BookingResponse } from "@/types";

type ServiceKey = "booking" | "smoke" | "dj";

interface BookingPrefillDetail {
  date?: string;
  session?: string;
  service?: ServiceKey | "combo";
}

const SESSIONS = ["Sáng", "Trưa", "Chiều", "Tối"];

function formatVND(n: number): string {
  return `${n.toLocaleString("vi-VN")}đ`;
}

// "DD/MM/YYYY" -> "YYYY-MM-DD" 
function normalizeDateForInput(s: string): string {
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  return s;
}

// "YYYY-MM-DD" -> "DD/MM/YYYY"
function toDisplayDate(s: string): string {
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  return s;
}

export default function ContactSection() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [session, setSession] = useState("Tối");
  const [eventType, setEventType] = useState<string>(BOOKING_EVENT_TYPES[0]);
  const [notes, setNotes] = useState("");
  const [booking, setBooking] = useState(false);
  const [smoke, setSmoke] = useState(false);
  const [dj, setDj] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [gotcha, setGotcha] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [formError, setFormError] = useState("");
  const sectionRef = useRef<HTMLElement>(null);

  const smokeFree = booking;

  const applyPrefill = (d: BookingPrefillDetail) => {
    if (d.date) setDate(normalizeDateForInput(d.date));
    if (d.session && SESSIONS.includes(d.session)) setSession(d.session);
    if (d.service === "booking") setBooking(true);
    if (d.service === "smoke") setSmoke(true);
    if (d.service === "dj") setDj(true);
    if (d.service === "combo") {
      setSmoke(true);
      setDj(true);
    }
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qDate = params.get("date");
    const qSession = params.get("session");
    const qService = params.get("service") as ServiceKey | "combo" | null;
    if (qDate || qSession || qService) {
      applyPrefill({
        date: qDate ?? undefined,
        session: qSession ?? undefined,
        service: qService ?? undefined,
      });
    }

    const onPrefill = (e: Event) => {
      applyPrefill((e as CustomEvent<BookingPrefillDetail>).detail ?? {});
    };
    window.addEventListener("booking:prefill", onPrefill);
    return () => window.removeEventListener("booking:prefill", onPrefill);
  }, []);

  const selectedServices = [
    booking ? "Booking DJ" : null,
    smoke ? (smokeFree ? "Súng khói (tặng kèm)" : "Súng khói") : null,
    dj ? "Bàn DJ Pioneer" : null,
  ].filter(Boolean) as string[];

  const costLabel = booking
    ? "Báo giá trọn gói theo sự kiện"
    : smoke || dj
      ? `Từ ${formatVND((smoke ? 500000 : 0) + (dj ? 800000 : 0))}`
      : "Chưa chọn thiết bị";

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Vui lòng nhập họ và tên.";
    const cleanPhone = phone.replace(/[\s.-]/g, "");
    const vnPhone = /^(0|\+84)(3|5|7|8|9)[0-9]{8}$/;
    if (!cleanPhone) e.phone = "Vui lòng nhập số điện thoại.";
    else if (!vnPhone.test(cleanPhone)) e.phone = "Số điện thoại không hợp lệ (10 chữ số).";
    if (!date) e.date = "Vui lòng chọn ngày sự kiện.";
    if (selectedServices.length === 0) e.services = "Vui lòng chọn ít nhất một dịch vụ.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const buildMessage = () => {
    const lines = [
      "Xin chào DJ TUZEN, tôi muốn xác nhận đặt lịch:",
      `- Họ tên: ${name.trim()}`,
      `- SĐT: ${phone.trim()}`,
      `- Ngày: ${toDisplayDate(date)}`,
      `- Buổi: ${session}`,
      `- Loại sự kiện: ${eventType}`,
    ];
    if (selectedServices.length) lines.push(`- Dịch vụ: ${selectedServices.join(", ")}`);
    if (notes.trim()) lines.push(`- Ghi chú: ${notes.trim()}`);
    return lines.join("\n");
  };

  const reset = () => {
    setName("");
    setPhone("");
    setDate("");
    setSession("Tối");
    setEventType(BOOKING_EVENT_TYPES[0]);
    setNotes("");
    setBooking(false);
    setSmoke(false);
    setDj(false);
    setErrors({});
    setSubmitted(false);
    setGotcha("");
    setBookingId("");
    setFormError("");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setFormError("");

    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: "",
          service: selectedServices.join(", "),
          eventType,
          date,
          timeSlot: session,
          notes: notes.trim(),
          _gotcha: gotcha,
        }),
      });

      const data = (await res.json()) as BookingResponse;

      if (res.ok && data.success) {
        setBookingId(data.bookingId ?? "");
        setSubmitted(true);
        return;
      }

      const mapped: Record<string, string> = {};
      if (data.errors?.name) mapped.name = data.errors.name;
      if (data.errors?.phone) mapped.phone = data.errors.phone;
      if (data.errors?.date) mapped.date = data.errors.date;
      if (data.errors?.service) mapped.services = data.errors.service;
      setErrors(mapped);
      setFormError(data.message || "Có lỗi xảy ra, vui lòng thử lại.");
    } catch {
      setFormError("Không thể kết nối máy chủ. Vui lòng thử lại sau vài phút.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleZalo = async () => {
    try {
      await navigator.clipboard.writeText(buildMessage());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
    }
    window.open(`https://zalo.me/${siteConfig.phone.replace(/\s+/g, "")}`, "_blank");
  };

  if (submitted) {
    return (
      <section ref={sectionRef} id="contact" className="py-16 sm:py-20">
        <div className="container mx-auto max-w-3xl px-4 sm:px-6">
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center sm:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
              <Check className="h-8 w-8" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-ink">Đã ghi nhận yêu cầu giữ lịch!</h2>
            <p className="mt-2 text-sm text-ink-muted">
              DJ TUZEN sẽ liên hệ xác nhận với bạn trong thời gian sớm nhất.
            </p>
            {bookingId && (
              <p className="mt-2 text-xs text-ink-faint">
                Mã yêu cầu: <span className="font-semibold text-ink">{bookingId}</span>
              </p>
            )}

            <div className="mx-auto mt-6 max-w-md rounded-xl border border-line bg-surface p-4 text-left text-sm text-ink-muted">
              <p className="font-semibold text-ink">{name}</p>
              <p className="mt-1">{phone}</p>
              <p className="mt-1">
                {toDisplayDate(date)} · {session}
              </p>
              <p className="mt-1">Loại sự kiện: {eventType}</p>
              {selectedServices.length > 0 && (
                <p className="mt-1">Dịch vụ: {selectedServices.join(", ")}</p>
              )}
            </div>

            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleZalo}
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-ink transition hover:bg-accent-strong"
              >
                Nhắn tin Zalo xác nhận ngay
              </button>
              <button
                type="button"
                onClick={reset}
                className="rounded-xl border border-line bg-surface px-6 py-3 text-sm font-semibold text-ink transition hover:bg-surface-raised"
              >
                Gửi yêu cầu khác
              </button>
            </div>
            {copied && (
              <p className="mt-3 text-xs text-emerald-300">
                Đã sao chép nội dung đặt lịch vào bộ nhớ tạm.
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="contact" className="py-16 sm:py-20">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:p-10">
          <div className="max-w-2xl">
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Đặt lịch giữ chỗ ngay
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Chọn dịch vụ và điền thông tin — DJ TUZEN sẽ liên hệ xác nhận trong thời gian sớm nhất.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-3">
            <button
              type="button"
              onClick={() => setBooking(!booking)}
              className={`w-full rounded-xl border p-4 text-left transition ${booking ? "border-accent bg-accent/10" : "border-line bg-surface hover:bg-surface-raised"}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">Booking DJ</span>
                <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${booking ? "border-accent bg-accent text-accent-ink" : "border-line"}`}>
                  {booking && <Check className="h-3.5 w-3.5" />}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-muted">Trọn gói DJ cho sự kiện</p>
              {booking && (
                <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                  <Gift className="h-3.5 w-3.5" /> Tặng kèm MC Hype + Súng khói miễn phí
                </p>
              )}
            </button>

            <button
              type="button"
              onClick={() => !smokeFree && setSmoke(!smoke)}
              disabled={smokeFree}
              className={`w-full rounded-xl border p-4 text-left transition ${smokeFree ? "cursor-default border-emerald-500/40 bg-emerald-500/10" : smoke ? "border-accent bg-accent/10" : "border-line bg-surface hover:bg-surface-raised"}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">Súng khói</span>
                {smokeFree ? (
                  <span className="text-xs font-semibold text-emerald-300">Đã tặng kèm (Miễn phí)</span>
                ) : (
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${smoke ? "border-accent bg-accent text-accent-ink" : "border-line"}`}>
                    {smoke && <Check className="h-3.5 w-3.5" />}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                {smokeFree ? "Đi kèm miễn phí khi Booking DJ" : "Từ 500.000đ"}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setDj(!dj)}
              className={`w-full rounded-xl border p-4 text-left transition ${dj ? "border-accent bg-accent/10" : "border-line bg-surface hover:bg-surface-raised"}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">Bàn DJ Pioneer</span>
                <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${dj ? "border-accent bg-accent text-accent-ink" : "border-line"}`}>
                  {dj && <Check className="h-3.5 w-3.5" />}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-muted">Từ 800.000đ</p>
            </button>

            <div className="rounded-xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-faint">Chi phí tham khảo</p>
              <p className="mt-1 text-lg font-bold text-accent">{costLabel}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              name="_gotcha"
              value={gotcha}
              onChange={(e) => setGotcha(e.target.value)}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-ink-muted">Họ và tên *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
                />
                {errors.name && <p className="mt-1.5 text-xs text-red-400">{errors.name}</p>}
              </div>
              <div>
                <label className="text-xs font-semibold text-ink-muted">Điện thoại / Zalo *</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0912 345 678"
                  className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
                />
                {errors.phone && <p className="mt-1.5 text-xs text-red-400">{errors.phone}</p>}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-ink-muted">Loại sự kiện *</label>
              <div className="relative mt-2">
                <PartyPopper className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-accent" />
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface pl-10 pr-4 py-3 text-sm text-ink focus:border-accent focus:outline-none"
                >
                  {BOOKING_EVENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-ink-muted">Ngày sự kiện *</label>
                <div className="relative mt-2">
                  <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-accent" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-line bg-surface pl-10 pr-4 py-3 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                {errors.date && <p className="mt-1.5 text-xs text-red-400">{errors.date}</p>}
              </div>
              <div>
                <label className="text-xs font-semibold text-ink-muted">Buổi diễn</label>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {SESSIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSession(s)}
                      className={`rounded-lg border py-2.5 text-sm transition ${session === s ? "border-accent bg-accent/15 text-accent" : "border-line bg-surface text-ink-muted hover:bg-surface-raised"}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-ink-muted">Ghi chú</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Yêu cầu thêm (nếu có)..."
                className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
              />
            </div>

            {errors.services && <p className="text-xs text-red-400">{errors.services}</p>}

            {formError && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-4 text-sm font-bold text-accent-ink transition hover:bg-accent-strong disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Đang gửi...
                </>
              ) : (
                <>
                  Gửi yêu cầu giữ lịch ngay <Send className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
          </div>
        </div>
      </div>
    </section>
  );
}

