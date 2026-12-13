/** Định dạng số theo kiểu Việt Nam (1.234.567) – không phụ thuộc Intl để chạy ổn định trên Hermes iOS/Android. */
export function formatMoney(value: number) {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  const sign = safe < 0 ? "-" : "";
  const digits = String(Math.abs(safe));
  return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatSignedMoney(value: number) {
  if (value > 0) {
    return `+${formatMoney(value)}`;
  }
  return formatMoney(value);
}

export function formatCompactMoney(value: number) {
  const absolute = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (absolute >= 1_000_000_000) {
    return `${sign}${trimDecimal(absolute / 1_000_000_000)} tỷ`;
  }

  if (absolute >= 1_000_000) {
    return `${sign}${trimDecimal(absolute / 1_000_000)}tr`;
  }

  if (absolute >= 1_000) {
    return `${sign}${Math.round(absolute / 1_000)}k`;
  }

  return formatMoney(value);
}

/** Lấy phần chữ số từ chuỗi người dùng nhập. */
export function parseMoney(input: string | number | null | undefined) {
  const digits = String(input ?? "").replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

function trimDecimal(value: number) {
  const rounded = Math.round(value * 10) / 10;
  return String(rounded).replace(".", ",");
}
