import { Fund } from "../types";
import { parseISODate } from "./date";

export const FUND_ICONS = [
  "wallet",
  "fast-food",
  "cart",
  "cafe",
  "shield-checkmark",
  "home",
  "car",
  "airplane",
  "school",
  "medkit",
  "gift",
  "phone-portrait",
  "trending-up",
  "heart",
  "game-controller"
] as const;

export const FUND_COLORS = ["#0F766E", "#2563EB", "#7C3AED", "#DB2777", "#EA580C", "#CA8A04", "#16A34A", "#475569"];

/** Số tháng còn lại tới ngày mục tiêu (tối thiểu 1). */
export function monthsUntil(targetDate: string | null) {
  const target = parseISODate(targetDate);
  if (!target) {
    return null;
  }
  const now = new Date();
  const months = (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
  return Math.max(months, 1);
}

export function fundProgress(fund: Fund) {
  return fund.targetAmount > 0 ? Math.min(fund.balance / fund.targetAmount, 1) : 0;
}

export function fundRemaining(fund: Fund) {
  return Math.max(fund.targetAmount - fund.balance, 0);
}

/** Cần để dành mỗi tháng để kịp mục tiêu (null nếu không có hạn). */
export function monthlyNeeded(fund: Fund) {
  const months = monthsUntil(fund.targetDate);
  const remaining = fundRemaining(fund);
  if (!months || remaining <= 0) {
    return null;
  }
  return Math.ceil(remaining / months / 1000) * 1000;
}

export function isOverdue(fund: Fund) {
  const target = parseISODate(fund.targetDate);
  return Boolean(target && target.getTime() < Date.now() && fundRemaining(fund) > 0);
}

export interface AllocationRule {
  id: "jars" | "503020";
  name: string;
  description: string;
  parts: { name: string; percent: number; description: string; saving: boolean; icon: string; color: string }[];
}

/** Các quy tắc chia tiền phổ biến. "saving" = phần nên đưa vào quỹ. */
export const ALLOCATION_RULES: AllocationRule[] = [
  {
    id: "jars",
    name: "6 chiếc hũ",
    description: "Chia thu nhập vào 6 hũ theo tỷ lệ cố định – phương pháp phổ biến nhất.",
    parts: [
      { name: "Thiết yếu", percent: 55, description: "Ăn uống, nhà, điện nước, đi lại", saving: false, icon: "home", color: "#475569" },
      { name: "Tiết kiệm dài hạn", percent: 10, description: "Mua nhà, xe, việc lớn", saving: true, icon: "shield-checkmark", color: "#0F766E" },
      { name: "Giáo dục", percent: 10, description: "Học tập, sách, khóa học", saving: true, icon: "school", color: "#2563EB" },
      { name: "Hưởng thụ", percent: 10, description: "Du lịch, giải trí, mua sắm", saving: true, icon: "airplane", color: "#DB2777" },
      { name: "Tự do tài chính", percent: 10, description: "Đầu tư, quỹ khẩn cấp – không tiêu", saving: true, icon: "trending-up", color: "#16A34A" },
      { name: "Cho đi", percent: 5, description: "Biếu tặng, từ thiện", saving: true, icon: "gift", color: "#EA580C" }
    ]
  },
  {
    id: "503020",
    name: "50/30/20",
    description: "Đơn giản: 50% nhu cầu, 30% mong muốn, 20% tiết kiệm.",
    parts: [
      { name: "Nhu cầu", percent: 50, description: "Chi phí bắt buộc hằng tháng", saving: false, icon: "home", color: "#475569" },
      { name: "Mong muốn", percent: 30, description: "Ăn ngoài, giải trí, mua sắm", saving: false, icon: "heart", color: "#DB2777" },
      { name: "Tiết kiệm", percent: 20, description: "Quỹ khẩn cấp, mục tiêu, đầu tư", saving: true, icon: "wallet", color: "#0F766E" }
    ]
  }
];
