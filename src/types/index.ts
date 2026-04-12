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
  totalPeopleOweYou: number;
  totalYouOweOthers: number;
  debtNet: number;
}
