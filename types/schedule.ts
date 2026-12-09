export type ScheduleCategory = "DJ" | "RENTAL";

export interface ScheduleEvent {
  date: string; // "DD/MM/YYYY"
  session: string; // "Sáng" | "Trưa" | "Chiều" | "Tối"
  category: ScheduleCategory; // "DJ" | "RENTAL"
  event_type: string; // Đám cưới, Sinh nhật, Event...
  location: string;
  status: string; // "Đã chốt lịch" | "Đang giữ chỗ" (tự chuyển "Đã diễn" khi qua ngày)
}
