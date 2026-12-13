import { router, useLocalSearchParams } from "expo-router";

import { TransactionForm } from "@/src/components/forms/TransactionForm";
import { NotFound } from "@/src/components/NotFound";
import { useFocusFetch } from "@/src/hooks/useFocusFetch";
import { useCategoryStore } from "@/src/store/useCategoryStore";
import { useTransactionStore } from "@/src/store/useTransactionStore";
import { toISODate } from "@/src/utils/date";
import { formatMoney } from "@/src/utils/money";
import { firstParam } from "@/src/utils/params";
import { confirmDestructive, errorMessage, showError, showSuccess } from "@/src/utils/toast";
import { categoryName, transactionType } from "@/src/utils/transactions";

export default function TransactionEditScreen() {
  const id = firstParam(useLocalSearchParams<{ id: string }>().id) ?? "";
  const item = useTransactionStore((state) => state.byId[id]);
  const loading = useTransactionStore((state) => state.loading);
  const update = useTransactionStore((state) => state.update);
  const remove = useTransactionStore((state) => state.remove);
  const fetchCategories = useCategoryStore((state) => state.fetch);

  useFocusFetch(() => fetchCategories(), []);

  if (!item) {
    return <NotFound loading={loading} title="Không tìm thấy giao dịch" />;
  }

  const onDelete = () =>
    confirmDestructive({
      title: "Xóa giao dịch?",
      message: `${categoryName(item)} · ${formatMoney(item.amount)} đ`,
      onConfirm: () => {
        remove(item._id)
          .then(() => {
            showSuccess("Đã xóa giao dịch");
            router.dismissTo("/transactions");
          })
          .catch((error) => showError(errorMessage(error, "Không thể xóa giao dịch")));
      }
    });

  return (
    // key theo id: form chỉ khởi tạo giá trị MỘT lần (bản cũ reset form mỗi lần tải lại → mất dữ liệu đang nhập).
    <TransactionForm
      key={item._id}
      submitLabel="Cập nhật"
      initialValues={{
        type: transactionType(item),
        date: toISODate(item.date),
        categoryId: item.categoryId?._id ?? "",
        amount: String(item.amount),
        note: item.note ?? ""
      }}
      onDelete={onDelete}
      onSubmit={async (payload) => {
        try {
          await update(item._id, payload);
          showSuccess("Đã cập nhật giao dịch");
          router.back();
        } catch (error) {
          showError(errorMessage(error, "Không thể cập nhật giao dịch"));
        }
      }}
    />
  );
}
