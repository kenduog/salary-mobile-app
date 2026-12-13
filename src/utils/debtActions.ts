import { Debt } from "../types";
import { debtPersonName, isDebtSettled } from "./debts";
import { formatMoney } from "./money";
import { showActionSheet } from "./actionSheet";
import { errorMessage, showError, showSuccess } from "./toast";

type Remove = (id: string, withTransactions?: boolean) => Promise<void>;

/**
 * Xóa nợ, 2 lựa chọn:
 * - Giữ lịch sử thu chi: tiền đã thật sự ra/vào (thường dùng khi đã trả xong).
 * - Xóa cả thu chi liên quan: dùng khi nhập nhầm khoản nợ.
 */
export function askDeleteDebt(item: Debt, remove: Remove, onDone?: () => void) {
  const run = (withTransactions: boolean) =>
    remove(item._id, withTransactions)
      .then(() => {
        showSuccess(withTransactions ? "Đã xóa nợ và các khoản thu chi liên quan" : "Đã xóa công nợ");
        onDone?.();
      })
      .catch((error) => showError(errorMessage(error, "Không thể xóa công nợ")));

  showActionSheet(
    `Xóa nợ ${debtPersonName(item)} · ${formatMoney(item.amount)} đ?`,
    [
      { label: "Xóa nợ, giữ lịch sử thu chi", onPress: () => void run(false) },
      { label: "Xóa nợ và cả thu chi liên quan", destructive: true, onPress: () => void run(true) }
    ],
    isDebtSettled(item)
      ? "Nợ đã trả xong – nên giữ lịch sử thu chi để số dư đúng."
      : "Chọn \"cả thu chi liên quan\" nếu khoản nợ này nhập nhầm."
  );
}

/** Sau khi trả dứt nợ: hỏi có xóa khoản nợ luôn không (giữ lịch sử thu chi). */
export function offerDeleteSettledDebt(item: Debt, remove: Remove) {
  showActionSheet(
    "Đã trả hết nợ 🎉",
    [
      {
        label: "Xóa khoản nợ này",
        destructive: true,
        onPress: () =>
          void remove(item._id, false)
            .then(() => showSuccess("Đã xóa khoản nợ, lịch sử thu chi vẫn giữ"))
            .catch((error) => showError(errorMessage(error, "Không thể xóa công nợ")))
      }
    ],
    `${debtPersonName(item)} đã tất toán ${formatMoney(item.amount)} đ. Xóa khỏi danh sách? (Các khoản thu chi vẫn được giữ.) Chọn Hủy để giữ lại.`
  );
}
