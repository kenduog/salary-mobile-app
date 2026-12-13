export type CategoryType = "income" | "expense";
export type DebtRole = "debtor" | "creditor";

export interface Category {
  _id: string;
  name: string;
  type: CategoryType;
  createdAt?: string;
  updatedAt?: string;
}

export interface DebtPerson {
  _id: string;
  name: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Debt {
  _id: string;
  personId: DebtPerson;
  role: DebtRole;
  amount: number;
  paidAmount?: number;
  remaining?: number;
  note?: string;
  debtDate: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Transaction {
  _id: string;
  date: string;
  categoryId: Category;
  amount: number;
  note?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface DashboardSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  openingBalance: number;
  cumulativeBalance: number;
  totalPeopleOweYou: number;
  totalYouOweOthers: number;
  debtNet: number;
}

export interface BalanceAdjustResult {
  adjustment: number;
  previousBalance: number;
  newBalance: number;
  transaction: Transaction | null;
}

export interface FundEntry {
  _id: string;
  /** Dương = nạp vào quỹ, âm = rút ra. */
  amount: number;
  date: string;
  note?: string;
  createdAt?: string;
}

export type FundKind = "saving" | "budget";

export interface Fund {
  _id: string;
  name: string;
  /** saving = quỹ tiết kiệm; budget = ngân sách chi mỗi tháng (targetAmount = hạn mức). */
  kind?: FundKind;
  categoryIds?: string[];
  icon: string;
  color: string;
  targetAmount: number;
  targetDate: string | null;
  allocationPercent: number;
  note?: string;
  archived?: boolean;
  balance: number;
  entries: FundEntry[];
  createdAt?: string;
}

export interface FundPayload {
  name: string;
  kind: FundKind;
  categoryIds: string[];
  icon: string;
  color: string;
  targetAmount: number;
  targetDate: string | null;
  allocationPercent: number;
  note: string;
  archived?: boolean;
}
