import { router, useLocalSearchParams } from "expo-router";

import { TransactionForm } from "@/src/components/forms/TransactionForm";
import { ModalCancel } from "@/src/components/ModalCancel";
import { useFocusFetch } from "@/src/hooks/useFocusFetch";
import { useCategoryStore } from "@/src/store/useCategoryStore";
import { useTransactionStore } from "@/src/store/useTransactionStore";
import { getTodayISODate } from "@/src/utils/date";
import { firstParam } from "@/src/utils/params";
import { errorMessage, showError, showSuccess } from "@/src/utils/toast";

export default function CreateTransactionScreen() {
  const params = useLocalSearchParams<{ type?: string }>();
  const fetchCategories = useCategoryStore((state) => state.fetch);
  const create = useTransactionStore((state) => state.create);

  // Chỉ tải danh mục; KHÔNG tải lại danh sách giao dịch (bản cũ ghi đè danh sách tháng đang xem).
  useFocusFetch(() => fetchCategories(), []);

  return (
    <>
      <ModalCancel />
      <TransactionForm
        submitLabel="Lưu giao dịch"
        initialValues={{
          type: firstParam(params.type) === "income" ? "income" : "expense",
          date: getTodayISODate(),
          categoryId: "",
          amount: "",
          note: ""
        }}
        onSubmit={async (payload) => {
          try {
            await create(payload);
            showSuccess("Đã thêm giao dịch");
            router.back();
          } catch (error) {
            showError(errorMessage(error, "Không thể tạo giao dịch"));
          }
        }}
      />
    </>
  );
}
