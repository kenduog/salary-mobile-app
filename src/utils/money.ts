export function formatMoney(value: number) {
  return new Intl.NumberFormat("vi-VN").format(value || 0);
}

export function formatCompactMoney(value: number) {
  const absolute = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (absolute >= 1_000_000) {
    return `${sign}${formatMoney(Math.round((absolute / 1_000_000) * 10) / 10)}tr`;
  }

  if (absolute >= 1_000) {
    return `${sign}${formatMoney(Math.round(absolute / 1_000))}k`;
  }

  return `${formatMoney(value)}`;
}
