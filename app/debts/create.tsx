import { router } from "expo-router";

import { DebtForm } from "@/src/components/forms/DebtForm";
import { ModalCancel } from "@/src/components/ModalCancel";
import { useFocusFetch } from "@/src/hooks/useFocusFetch";
import { useDebtPersonStore } from "@/src/store/useDebtPersonStore";
import { useDebtStore } from "@/src/store/useDebtStore";
import { getTodayISODate } from "@/src/utils/date";
import { errorMessage, showError, showSuccess } from "@/src/utils/toast";

export default function CreateDebtScreen() {
  const fetchPersons = useDebtPersonStore((state) => state.fetch);
  const create = useDebtStore((state) => state.create);

  useFocusFetch(() => fetchPersons(), []);

  return (
    <>
      <ModalCancel />
      <DebtForm
        submitLabel="Lưu công nợ"
        showRecordOption
        initialValues={{ personId: "", role: "debtor", amount: "", debtDate: getTodayISODate(), note: "" }}
        onSubmit={async (payload) => {
          try {
            await create(payload);
            showSuccess(
              payload.recordTransaction
                ? payload.role === "debtor"
                  ? "Đã thêm nợ và tạo khoản chi"
                  : "Đã thêm nợ và tạo khoản thu"
                : "Đã thêm công nợ"
            );
            router.back();
          } catch (error) {
            showError(errorMessage(error, "Không thể tạo công nợ"));
          }
        }}
      />
    </>
  );
}
