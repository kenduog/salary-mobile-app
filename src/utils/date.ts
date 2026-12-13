const WEEKDAYS = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];

export interface MonthYear {
  month: number;
  year: number;
}

/** Chuẩn hóa nhiều định dạng ngày về YYYY-MM-DD, trả về "" nếu không đọc được. */
export function toISODate(input: string | null | undefined) {
  const value = String(input ?? "").trim();

  if (!value) {
    return "";
  }

  const isoMatch = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }

  const slashMatch = value.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (slashMatch) {
    const [, day, month, year] = slashMatch;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }

  return "";
}

/** Date cục bộ (00:00) từ chuỗi ngày. */
export function parseISODate(input: string | null | undefined) {
  const iso = toISODate(input);
  if (!iso) {
    return null;
  }
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function dateToISO(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayISODate() {
  return dateToISO(new Date());
}

/** 13/12/2026 */
export function formatDateVN(input: string | null | undefined) {
  const date = parseISODate(input);
  if (!date) {
    return input ? String(input) : "Chưa có ngày";
  }
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

/** Thứ 6, 13/12/2026 */
export function formatDateLong(input: string | null | undefined) {
  const date = parseISODate(input);
  if (!date) {
    return formatDateVN(input);
  }
  return `${WEEKDAYS[date.getDay()]}, ${formatDateVN(input)}`;
}

/** "Hôm nay", "Hôm qua" hoặc "Thứ 6, 13/12" – dùng làm tiêu đề nhóm ngày. */
export function formatDayHeader(input: string) {
  const iso = toISODate(input);
  const today = getTodayISODate();
  const yesterday = dateToISO(addDays(new Date(), -1));

  if (iso === today) {
    return "Hôm nay";
  }
  if (iso === yesterday) {
    return "Hôm qua";
  }

  const date = parseISODate(iso);
  if (!date) {
    return input;
  }
  return `${WEEKDAYS[date.getDay()]}, ${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
}

export function getCurrentMonthYear(): MonthYear {
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() };
}

export function shiftMonth(current: MonthYear, step: number): MonthYear {
  const next = new Date(current.year, current.month - 1 + step, 1);
  return { month: next.getMonth() + 1, year: next.getFullYear() };
}

export function isSameMonthYear(a: MonthYear, b: MonthYear) {
  return a.month === b.month && a.year === b.year;
}

export function monthYearOf(input: string): MonthYear | null {
  const iso = toISODate(input);
  if (!iso) {
    return null;
  }
  return { year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) };
}

export function formatMonthYear({ month, year }: MonthYear) {
  return `Tháng ${month}/${year}`;
}

export function getDaysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}
