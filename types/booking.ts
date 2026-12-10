export interface BookingFormData {
  name: string;
  phone: string;
  email: string;
  service: string;
  eventType: string;
  date: string;
  timeSlot: string;
  notes: string;
  _gotcha?: string;
}

export interface BookingFormErrors {
  name?: string;
  phone?: string;
  email?: string;
  service?: string;
  eventType?: string;
  date?: string;
  timeSlot?: string;
  notes?: string;
  form?: string;
}

export interface BookingResponse {
  success: boolean;
  message: string;
  bookingId?: string;
  errors?: BookingFormErrors;
}

export const BOOKING_SERVICES = [
  "Booking DJ trọn gói",
  "Thuê bàn DJ Pioneer (XDJ-RX2)",
  "Thuê súng khói LED",
  "Combo DJ + Bàn DJ + Súng khói",
  "Âm thanh & ánh sáng sự kiện",
] as const;

export const BOOKING_TIME_SLOTS = [
  "09:00 - 11:30 (Sáng)",
  "14:00 - 17:00 (Chiều)",
  "19:00 - 21:00 (Tối)",
] as const;

export const BOOKING_EVENT_TYPES = [
  "Đám cưới",
  "Sinh nhật",
  "Club / Bar",
  "Sự kiện doanh nghiệp",
  "Tiệc tại gia",
  "Khác",
] as const;
