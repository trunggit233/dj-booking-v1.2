"use client";

import { useState } from "react";
import {
  BookingFormData,
  BookingFormErrors,
  BookingResponse,
  BOOKING_SERVICES,
  BOOKING_TIME_SLOTS,
  BOOKING_EVENT_TYPES,
} from "@/types";
import {
  Calendar,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  User,
  Phone,
  Mail,
  FileText,
  Briefcase,
  Loader2,
  PartyPopper,
} from "lucide-react";

interface BookingFormProps {
  className?: string;
  defaultService?: string;
  onSuccess?: (bookingId: string) => void;
}

export default function BookingForm({
  className = "",
  defaultService,
  onSuccess,
}: BookingFormProps) {
  const todayStr = new Date().toISOString().split("T")[0];

  const initialForm: BookingFormData = {
    name: "",
    phone: "",
    email: "",
    service: defaultService || BOOKING_SERVICES[0],
    eventType: BOOKING_EVENT_TYPES[0],
    date: todayStr,
    timeSlot: BOOKING_TIME_SLOTS[0],
    notes: "",
    _gotcha: "",
  };

  const [formData, setFormData] = useState<BookingFormData>(initialForm);
  const [errors, setErrors] = useState<BookingFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<{
    id: string;
    data: BookingFormData;
  } | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleChange = (
    field: keyof BookingFormData,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof BookingFormErrors]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as keyof BookingFormErrors];
        return next;
      });
    }
    if (serverError) setServerError(null);
  };

  const validateClient = (): boolean => {
    const errs: BookingFormErrors = {};
    if (!formData.name.trim()) {
      errs.name = "Vui lòng nhập họ và tên của bạn.";
    }
    const cleanPhone = formData.phone.replace(/[\s.-]/g, "");
    const vnPhoneRegex = /^(0|\+84)(3|5|7|8|9)[0-9]{8}$/;
    if (!cleanPhone) {
      errs.phone = "Vui lòng nhập số điện thoại.";
    } else if (!vnPhoneRegex.test(cleanPhone)) {
      errs.phone = "Số điện thoại không hợp lệ (10 chữ số).";
    }

    if (formData.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        errs.email = "Email không đúng định dạng.";
      }
    }

    if (!formData.eventType) {
      errs.eventType = "Vui lòng chọn loại sự kiện.";
    }

    if (!formData.date) {
      errs.date = "Vui lòng chọn ngày hẹn.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validateClient()) return;

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result: BookingResponse = await res.json();

      if (res.ok && result.success) {
        setSubmittedData({
          id: result.bookingId || `BK-${Date.now().toString(36).toUpperCase()}`,
          data: { ...formData },
        });
        if (onSuccess && result.bookingId) {
          onSuccess(result.bookingId);
        }
      } else {
        if (result.errors) {
          setErrors(result.errors);
        }
        setServerError(result.message || "Có lỗi xảy ra, vui lòng thử lại.");
      }
    } catch {
      setServerError("Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại mạng.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedData(null);
    setFormData(initialForm);
    setErrors({});
    setServerError(null);
  };

  if (submittedData) {
    return (
      <div className={`rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 sm:p-10 text-center ${className}`}>
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300 shadow-sm">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <span className="mt-4 inline-block rounded-full bg-emerald-500/20 px-3.5 py-1 text-xs font-semibold text-emerald-300">
          Mã đặt lịch: {submittedData.id}
        </span>
        <h3 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Đặt lịch tư vấn thành công!
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-sm text-ink-muted leading-relaxed">
          Cảm ơn bạn <strong className="font-semibold">{submittedData.data.name}</strong>.
          Đội ngũ chuyên viên sẽ liên hệ qua số điện thoại{" "}
          <strong className="font-semibold">{submittedData.data.phone}</strong> vào khung giờ{" "}
          <strong className="font-semibold">{submittedData.data.timeSlot}</strong> ngày{" "}
          <strong className="font-semibold">{submittedData.data.date}</strong> để trao đổi chi tiết.
        </p>

        <div className="mx-auto mt-6 max-w-md rounded-xl border border-line bg-surface p-4 text-left text-xs text-ink-muted shadow-2xs space-y-2">
          <div className="flex justify-between border-b border-line pb-2">
            <span className="text-ink-faint">Dịch vụ:</span>
            <span className="font-semibold text-ink">{submittedData.data.service}</span>
          </div>
          <div className="flex justify-between border-b border-line pb-2">
            <span className="text-ink-faint">Loại sự kiện:</span>
            <span className="font-semibold text-ink">{submittedData.data.eventType}</span>
          </div>
          <div className="flex justify-between border-b border-line pb-2">
            <span className="text-ink-faint">Thời gian hẹn:</span>
            <span className="font-semibold text-ink">
              {submittedData.data.timeSlot} - {submittedData.data.date}
            </span>
          </div>
          {submittedData.data.email && (
            <div className="flex justify-between border-b border-line pb-2">
              <span className="text-ink-faint">Email:</span>
              <span className="font-semibold text-ink">{submittedData.data.email}</span>
            </div>
          )}
        </div>

        <button
          onClick={handleReset}
          className="mt-8 inline-flex items-center justify-center rounded-xl bg-accent px-8 py-3 text-sm font-semibold text-accent-ink transition hover:bg-accent-strong hover:scale-102 active:scale-98"
        >
          Đặt lịch tư vấn khác
        </button>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-10 ${className}`}>
      <div className="border-b border-line pb-6">
        <h3 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Đặt lịch tư vấn
        </h3>
        <p className="mt-2 text-sm text-ink-muted">
          Chúng tôi sẽ cố gắng liên hệ sớm nhất có thể, bạn hãy điền thông tin để được tư vấn nhé.
        </p>
      </div>

      {serverError && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-400 mt-0.5" />
          <div>
            <p className="font-semibold">Không thể gửi yêu cầu</p>
            <p className="text-xs text-red-300 mt-0.5">{serverError}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <input
          type="text"
          name="_gotcha"
          value={formData._gotcha}
          onChange={(e) => handleChange("_gotcha", e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-ink-muted">
              Họ và tên <span className="text-red-500">*</span>
            </label>
            <div className="relative mt-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-ink-faint">
                <User className="h-4 w-4" />
              </div>
              <input
                type="text"
                placeholder="Nguyễn Văn A"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                className={`w-full rounded-xl border pl-10 pr-4 py-3 text-sm text-ink transition focus:outline-none ${
                  errors.name
                    ? "border-red-500 bg-red-500/10 focus:border-red-400"
                    : "border-line bg-page/40 focus:border-accent focus:bg-surface"
                }`}
              />
            </div>
            {errors.name && (
              <p className="mt-1.5 text-xs text-red-400">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-muted">
              Số điện thoại (Zalo) <span className="text-red-500">*</span>
            </label>
            <div className="relative mt-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-ink-faint">
                <Phone className="h-4 w-4" />
              </div>
              <input
                type="tel"
                placeholder="0912 345 678"
                value={formData.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                className={`w-full rounded-xl border pl-10 pr-4 py-3 text-sm text-ink transition focus:outline-none ${
                  errors.phone
                    ? "border-red-500 bg-red-500/10 focus:border-red-400"
                    : "border-line bg-page/40 focus:border-accent focus:bg-surface"
                }`}
              />
            </div>
            {errors.phone && (
              <p className="mt-1.5 text-xs text-red-400">{errors.phone}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-ink-muted">
              Email liên hệ <span className="text-xs text-ink-faint font-normal">(Không bắt buộc)</span>
            </label>
            <div className="relative mt-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-ink-faint">
                <Mail className="h-4 w-4" />
              </div>
              <input
                type="email"
                placeholder="name@gmail.com"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                className={`w-full rounded-xl border pl-10 pr-4 py-3 text-sm text-ink transition focus:outline-none ${
                  errors.email
                    ? "border-red-500 bg-red-500/10 focus:border-red-400"
                    : "border-line bg-page/40 focus:border-accent focus:bg-surface"
                }`}
              />
            </div>
            {errors.email && (
              <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-muted">
              Dịch vụ bạn quan tâm <span className="text-red-500">*</span>
            </label>
            <div className="relative mt-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-ink-faint">
                <Briefcase className="h-4 w-4" />
              </div>
              <select
                value={formData.service}
                onChange={(e) => handleChange("service", e.target.value)}
                className="w-full rounded-xl border border-line bg-page/40 pl-10 pr-8 py-3 text-sm text-ink transition focus:border-accent focus:bg-surface focus:outline-none cursor-pointer"
              >
                {BOOKING_SERVICES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            {errors.service && (
              <p className="mt-1.5 text-xs text-red-400">{errors.service}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-muted">
            Loại sự kiện <span className="text-red-500">*</span>
          </label>
          <div className="relative mt-2">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-ink-faint">
              <PartyPopper className="h-4 w-4" />
            </div>
            <select
              value={formData.eventType}
              onChange={(e) => handleChange("eventType", e.target.value)}
              className="w-full rounded-xl border border-line bg-page/40 pl-10 pr-8 py-3 text-sm text-ink transition focus:border-accent focus:bg-surface focus:outline-none cursor-pointer"
            >
              {BOOKING_EVENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          {errors.eventType && (
            <p className="mt-1.5 text-xs text-red-400">{errors.eventType}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-ink-muted">
              Chọn ngày hẹn tư vấn <span className="text-red-500">*</span>
            </label>
            <div className="relative mt-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-ink-faint">
                <Calendar className="h-4 w-4" />
              </div>
              <input
                type="date"
                min={todayStr}
                value={formData.date}
                onChange={(e) => handleChange("date", e.target.value)}
                className={`w-full rounded-xl border pl-10 pr-4 py-3 text-sm text-ink transition focus:outline-none cursor-pointer ${
                  errors.date
                    ? "border-red-500 bg-red-500/10 focus:border-red-400"
                    : "border-line bg-page/40 focus:border-accent focus:bg-surface"
                }`}
              />
            </div>
            {errors.date && (
              <p className="mt-1.5 text-xs text-red-400">{errors.date}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-muted">
              Khung giờ mong muốn <span className="text-red-500">*</span>
            </label>
            <div className="relative mt-2">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-ink-faint">
                <Clock className="h-4 w-4" />
              </div>
              <select
                value={formData.timeSlot}
                onChange={(e) => handleChange("timeSlot", e.target.value)}
                className="w-full rounded-xl border border-line bg-page/40 pl-10 pr-8 py-3 text-sm text-ink transition focus:border-accent focus:bg-surface focus:outline-none cursor-pointer"
              >
                {BOOKING_TIME_SLOTS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            {errors.timeSlot && (
              <p className="mt-1.5 text-xs text-red-400">{errors.timeSlot}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-muted">
            Ghi chú
          </label>
          <div className="relative mt-2">
            <textarea
              rows={3}
              placeholder="Nội dung"
              value={formData.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              className="w-full rounded-xl border border-line bg-page/40 p-4 text-sm text-ink transition focus:border-accent focus:bg-surface focus:outline-none"
            />
          </div>
          {errors.notes && (
            <p className="mt-1.5 text-xs text-red-400">{errors.notes}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-8 py-4 text-sm font-bold text-accent-ink shadow-sm transition hover:bg-accent-strong hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Đang gửi thông tin...
            </>
          ) : (
            <>
              Xác nhận đặt lịch tư vấn
              <Send className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
