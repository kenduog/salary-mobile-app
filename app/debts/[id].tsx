import { router, useLocalSearchParams } from "expo-router";

import { DebtForm } from "@/src/components/forms/DebtForm";
import { NotFound } from "@/src/components/NotFound";
import { useFocusFetch } from "@/src/hooks/useFocusFetch";
import { useDebtPersonStore } from "@/src/store/useDebtPersonStore";
import { useDebtStore } from "@/src/store/useDebtStore";
import { toISODate } from "@/src/utils/date";
import { debtPaid, debtPersonId, debtPersonName } from "@/src/utils/debts";
import { formatMoney } from "@/src/utils/money";
import { firstParam } from "@/src/utils/params";
import { confirmDestructive, errorMessage, showError, showSuccess } from "@/src/utils/toast";

export default function EditDebtScreen() {
  const id = firstParam(useLocalSearchParams<{ id: string }>().id) ?? "";
  const item = useDebtStore((state) => state.data.find((entry) => entry._id === id));
  const loading = useDebtStore((state) => state.loading);
  const error = useDebtStore((state) => state.error);
  const loaded = useDebtStore((state) => state.loaded);
  const fetchDebts = useDebtStore((state) => state.fetch);
  const update = useDebtStore((state) => state.update);
  const remove = useDebtStore((state) => state.remove);
  const fetchPersons = useDebtPersonStore((state) => state.fetch);

  useFocusFetch(() => Promise.all([fetchPersons(), loaded ? Promise.resolve() : fetchDebts()]), []);

  if (!item) {
    return <NotFound loading={loading || !loaded} error={error} title="Không tìm thấy công nợ" onRetry={() => void fetchDebts()} />;
  }

  const onDelete = () =>
    confirmDestructive({
      title: "Xóa công nợ?",
      message: `${debtPersonName(item)} · ${formatMoney(item.amount)} đ`,
      onConfirm: () => {
        remove(item._id)
          .then(() => {
            showSuccess("Đã xóa công nợ");
            router.back();
          })
          .catch((removeError) => showError(errorMessage(removeError, "Không thể xóa công nợ")));
      }
    });

  return (
    <DebtForm
      key={item._id}
      submitLabel="Cập nhật"
      paidAmount={debtPaid(item)}
      initialValues={{
        personId: debtPersonId(item),
        role: item.role,
        amount: String(item.amount),
        debtDate: toISODate(item.debtDate),
        note: item.note ?? ""
      }}
      onDelete={onDelete}
      onSubmit={async (payload) => {
        try {
          await update(item._id, payload);
          showSuccess("Đã cập nhật công nợ");
          router.back();
        } catch (updateError) {
          showError(errorMessage(updateError, "Không thể cập nhật công nợ"));
        }
      }}
    />
  );
}
