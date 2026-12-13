import { Debt } from "../types";

export function debtPaid(debt: Debt) {
  return debt.paidAmount || 0;
}

export function debtRemaining(debt: Debt) {
  if (typeof debt.remaining === "number") {
    return Math.max(debt.remaining, 0);
  }
  return Math.max(debt.amount - debtPaid(debt), 0);
}

export function isDebtSettled(debt: Debt) {
  return debtRemaining(debt) <= 0;
}

export function debtPersonName(debt: Debt) {
  const person = debt.personId as Debt["personId"] | string | null | undefined;
  if (person && typeof person === "object") {
    return person.name;
  }
  return "Không rõ";
}

export function debtPersonId(debt: Debt) {
  const person = debt.personId as Debt["personId"] | string | null | undefined;
  if (person && typeof person === "object") {
    return person._id;
  }
  return typeof person === "string" ? person : "";
}
