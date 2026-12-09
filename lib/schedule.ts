import { ScheduleCategory, ScheduleEvent } from "@/types";

export const CATEGORY_META: Record<
  ScheduleCategory,
  { label: string; dot: string; badge: string }
> = {
  DJ: {
    label: "Lịch diễn DJ",
    dot: "bg-rose-500",
    badge: "bg-rose-500/15 text-rose-300",
  },
  RENTAL: {
    label: "Thuê súng khói & bàn DJ",
    dot: "bg-violet-500",
    badge: "bg-violet-500/15 text-violet-300",
  },
};

export const STATUS_META: Record<string, string> = {
  "Đã chốt lịch": "bg-emerald-500/15 text-emerald-300",
  "Đang giữ chỗ": "bg-amber-500/15 text-amber-300",
  "Đã diễn": "bg-white/10 text-ink-faint",
};

export const SESSION_ORDER = ["Sáng", "Trưa", "Chiều", "Tối"];

export function parseDMY(s: string): Date {
  const [d, m, y] = s.split("/").map(Number);
  return new Date(y, m - 1, d);
}

export function toDMY(d: Date): string {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function isPastDate(s: string): boolean {
  const target = parseDMY(s);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return target.getTime() < today.getTime();
}

export function eventStatus(e: ScheduleEvent): string {
  return isPastDate(e.date) ? "Đã diễn" : e.status;
}

// Lấy ID từ link Google Sheet (hỗ trợ link đầy đủ hoặc chỉ mỗi ID)
function extractSheetId(value: string): string | null {
  const v = value.trim();
  const match = v.match(/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (match) return match[1];
  if (/^[a-zA-Z0-9_-]{20,}$/.test(v)) return v;
  return null;
}

function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];

    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (c !== "\r") {
      field += c;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

function mapRowsToEvents(rows: string[][]): ScheduleEvent[] {
  if (rows.length < 2) return [];

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const col = (name: string) => header.indexOf(name);

  const iDate = col("date");
  const iSession = col("session");
  const iCategory = col("category");
  const iEventType = col("event_type");
  const iLocation = col("location");
  const iStatus = col("status");

  if (iDate === -1 || iEventType === -1) return [];

  return rows
    .slice(1)
    .map((r) => ({
      date: (r[iDate] ?? "").trim(),
      session: iSession >= 0 ? (r[iSession] ?? "").trim() : "",
      category:
        iCategory >= 0 && (r[iCategory] ?? "").trim().toUpperCase() === "RENTAL"
          ? ("RENTAL" as ScheduleCategory)
          : ("DJ" as ScheduleCategory),
      event_type: (r[iEventType] ?? "").trim(),
      location: iLocation >= 0 ? (r[iLocation] ?? "").trim() : "",
      status: iStatus >= 0 ? (r[iStatus] ?? "").trim() : "",
    }))
    .filter((e) => e.date && e.event_type);
}

export async function getScheduleEvents(): Promise<ScheduleEvent[]> {
  const raw = process.env.GOOGLE_SHEET_URL;
  const id = raw ? extractSheetId(raw) : null;
  if (!id) {
    console.warn("[SCHEDULE] Chưa cấu hình GOOGLE_SHEET_URL — hiển thị lịch trống.");
    return [];
  }

  const url = `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=0`;

  try {
    const res = await fetch(url, { next: { revalidate: 300 } }); // cache 5 phút
    if (!res.ok) {
      console.warn(`[SCHEDULE] Không đọc được Google Sheet (HTTP ${res.status}).`);
      return [];
    }
    const csv = (await res.text()).replace(/^\uFEFF/, "");
    const events = mapRowsToEvents(parseCSV(csv));
    if (events.length === 0) {
      console.warn("[SCHEDULE] Google Sheet không có dữ liệu hoặc thiếu cột `date` / `event_type`.");
    }
    return events;
  } catch (error) {
    console.error("[SCHEDULE ERROR]:", error);
    return [];
  }
}
