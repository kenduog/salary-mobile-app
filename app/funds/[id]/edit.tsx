import { router, Stack, useLocalSearchParams } from "expo-router";

import { FundForm } from "@/src/components/forms/FundForm";
import { NotFound } from "@/src/components/NotFound";
import { useFocusFetch } from "@/src/hooks/useFocusFetch";
import { useFundStore } from "@/src/store/useFundStore";
import { toISODate } from "@/src/utils/date";
import { firstParam } from "@/src/utils/params";
import { confirmDestructive, errorMessage, showError, showSuccess } from "@/src/utils/toast";

export default function EditFundScreen() {
  const id = firstParam(useLocalSearchParams<{ id: string }>().id) ?? "";
  const fund = useFundStore((state) => state.data.find((entry) => entry._id === id));
  const loaded = useFundStore((state) => state.loaded);
  const loading = useFundStore((state) => state.loading);
  const fetch = useFundStore((state) => state.fetch);
  const update = useFundStore((state) => state.update);
  const remove = useFundStore((state) => state.remove);

  useFocusFetch(() => (loaded ? Promise.resolve() : fetch()), []);

  if (!fund) {
    return <NotFound loading={loading || !loaded} title="Không tìm thấy quỹ" />;
  }

  return (
    <>
    <Stack.Screen options={{ title: fund.kind === "budget" ? "Sửa ngân sách" : "Sửa quỹ" }} />
    <FundForm
      key={fund._id}
      submitLabel="Cập nhật"
      initialValues={{
        name: fund.name,
        kind: fund.kind ?? "saving",
        categoryIds: fund.categoryIds ?? [],
        icon: fund.icon,
        color: fund.color,
        targetAmount: fund.targetAmount,
        targetDate: fund.targetDate ? toISODate(fund.targetDate) : null,
        allocationPercent: fund.allocationPercent,
        note: fund.note ?? "",
        archived: fund.archived
      }}
      onDelete={() =>
        confirmDestructive({
          title: `Xóa "${fund.name}"?`,
          message: "Lịch sử nạp/rút của quỹ sẽ bị xóa. Số dư thu chi không bị ảnh hưởng.",
          onConfirm: () => {
            remove(fund._id)
              .then(() => {
                showSuccess("Đã xóa quỹ");
                router.dismissTo("/savings");
              })
              .catch((error) => showError(errorMessage(error, "Không thể xóa quỹ")));
          }
        })
      }
      onSubmit={async (payload) => {
        try {
          await update(fund._id, payload);
          showSuccess("Đã cập nhật quỹ");
          router.back();
        } catch (error) {
          showError(errorMessage(error, "Không thể cập nhật quỹ"));
        }
      }}
    />
    </>
  );
}
