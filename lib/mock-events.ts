import { ScheduleEvent } from "@/types";

// Tạo chuỗi ngày DD/MM/YYYY lệch so với hôm nay (offsetDays ngày).
// Dùng để dữ liệu mẫu luôn có đủ "đã diễn" + "sắp tới" mỗi khi xem demo.
function dmy(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

// Dữ liệu mẫu — đúng cấu trúc cột của Google Sheet:
// date | session | category | event_type | location | status
export const mockEvents: ScheduleEvent[] = [
  { date: dmy(-12), session: "Tối", category: "DJ", event_type: "Đám cưới", location: "Hà Nội", status: "Đã chốt lịch" },
  { date: dmy(-9), session: "Tối", category: "DJ", event_type: "Sinh nhật", location: "TP.HCM", status: "Đã chốt lịch" },
  { date: dmy(-6), session: "Chiều", category: "RENTAL", event_type: "Cho thuê súng khói", location: "Đà Nẵng", status: "Đã chốt lịch" },
  { date: dmy(-3), session: "Tối", category: "DJ", event_type: "Event ra mắt", location: "Hà Nội", status: "Đã chốt lịch" },
  { date: dmy(-1), session: "Tối", category: "DJ", event_type: "Đám cưới", location: "Hải Phòng", status: "Đã chốt lịch" },
  { date: dmy(0), session: "Tối", category: "DJ", event_type: "Đám cưới", location: "Hà Nội", status: "Đã chốt lịch" },
  { date: dmy(2), session: "Chiều", category: "RENTAL", event_type: "Cho thuê bàn DJ", location: "Hà Nội", status: "Đang giữ chỗ" },
  { date: dmy(5), session: "Tối", category: "DJ", event_type: "Sinh nhật", location: "TP.HCM", status: "Đang giữ chỗ" },
  { date: dmy(9), session: "Tối", category: "DJ", event_type: "Event công ty", location: "Bắc Ninh", status: "Đang giữ chỗ" },
  { date: dmy(12), session: "Tối", category: "DJ", event_type: "Đám cưới", location: "Hà Nội", status: "Đã chốt lịch" },
  { date: dmy(12), session: "Chiều", category: "RENTAL", event_type: "Cho thuê súng khói", location: "Hà Nội", status: "Đang giữ chỗ" },
  { date: dmy(18), session: "Tối", category: "RENTAL", event_type: "Cho thuê bàn DJ", location: "Vĩnh Phúc", status: "Đã chốt lịch" },
];
