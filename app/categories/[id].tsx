import { router, useLocalSearchParams } from "expo-router";

import { CategoryForm } from "@/src/components/forms/NameForm";
import { NotFound } from "@/src/components/NotFound";
import { useFocusFetch } from "@/src/hooks/useFocusFetch";
import { useCategoryStore } from "@/src/store/useCategoryStore";
import { firstParam } from "@/src/utils/params";
import { confirmDestructive, errorMessage, showError, showSuccess } from "@/src/utils/toast";

export default function EditCategoryScreen() {
  const id = firstParam(useLocalSearchParams<{ id: string }>().id) ?? "";
  const item = useCategoryStore((state) => state.data.find((entry) => entry._id === id));
  const loaded = useCategoryStore((state) => state.loaded);
  const loading = useCategoryStore((state) => state.loading);
  const fetch = useCategoryStore((state) => state.fetch);
  const update = useCategoryStore((state) => state.update);
  const remove = useCategoryStore((state) => state.remove);

  useFocusFetch(() => (loaded ? Promise.resolve() : fetch()), []);

  if (!item) {
    return <NotFound loading={loading || !loaded} title="Không tìm thấy danh mục" />;
  }

  return (
    <CategoryForm
      key={item._id}
      submitLabel="Cập nhật"
      initialValues={{ name: item.name, type: item.type }}
      onDelete={() =>
        confirmDestructive({
          title: `Xóa "${item.name}"?`,
          message: "Không thể xóa danh mục đang được dùng cho giao dịch.",
          onConfirm: () => {
            remove(item._id)
              .then(() => {
                showSuccess("Đã xóa danh mục");
                router.back();
              })
              .catch((error) => showError(errorMessage(error, "Không thể xóa danh mục")));
          }
        })
      }
      onSubmit={async (values) => {
        try {
          await update(item._id, values);
          showSuccess("Đã cập nhật danh mục");
          router.back();
        } catch (error) {
          showError(errorMessage(error, "Không thể cập nhật danh mục"));
        }
      }}
    />
  );
}
