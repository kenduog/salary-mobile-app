import { router, useLocalSearchParams } from "expo-router";

import { PersonForm } from "@/src/components/forms/NameForm";
import { NotFound } from "@/src/components/NotFound";
import { useFocusFetch } from "@/src/hooks/useFocusFetch";
import { useDebtPersonStore } from "@/src/store/useDebtPersonStore";
import { useDebtStore } from "@/src/store/useDebtStore";
import { firstParam } from "@/src/utils/params";
import { confirmDestructive, errorMessage, showError, showSuccess } from "@/src/utils/toast";

export default function EditDebtPersonScreen() {
  const id = firstParam(useLocalSearchParams<{ id: string }>().id) ?? "";
  const item = useDebtPersonStore((state) => state.data.find((entry) => entry._id === id));
  const loaded = useDebtPersonStore((state) => state.loaded);
  const loading = useDebtPersonStore((state) => state.loading);
  const fetch = useDebtPersonStore((state) => state.fetch);
  const update = useDebtPersonStore((state) => state.update);
  const remove = useDebtPersonStore((state) => state.remove);
  const fetchDebts = useDebtStore((state) => state.fetch);

  useFocusFetch(() => (loaded ? Promise.resolve() : fetch()), []);

  if (!item) {
    return <NotFound loading={loading || !loaded} title="Không tìm thấy người này" />;
  }

  return (
    <PersonForm
      key={item._id}
      initialName={item.name}
      submitLabel="Cập nhật"
      onDelete={() =>
        confirmDestructive({
          title: `Xóa "${item.name}"?`,
          message: "Không thể xóa người đang có công nợ.",
          onConfirm: () => {
            remove(item._id)
              .then(() => {
                showSuccess("Đã xóa");
                router.back();
              })
              .catch((error) => showError(errorMessage(error, "Không thể xóa người")));
          }
        })
      }
      onSubmit={async (values) => {
        try {
          await update(item._id, values);
          // Tên người hiển thị trong công nợ → tải lại để đồng bộ.
          void fetchDebts();
          showSuccess("Đã cập nhật");
          router.back();
        } catch (error) {
          showError(errorMessage(error, "Không thể cập nhật"));
        }
      }}
    />
  );
}
