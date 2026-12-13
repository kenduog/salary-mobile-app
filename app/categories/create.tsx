import { router, useLocalSearchParams } from "expo-router";

import { CategoryForm } from "@/src/components/forms/NameForm";
import { ModalCancel } from "@/src/components/ModalCancel";
import { useCategoryStore } from "@/src/store/useCategoryStore";
import { firstParam } from "@/src/utils/params";
import { errorMessage, showError, showSuccess } from "@/src/utils/toast";

export default function CreateCategoryScreen() {
  const params = useLocalSearchParams<{ type?: string }>();
  const create = useCategoryStore((state) => state.create);

  return (
    <>
      <ModalCancel />
      <CategoryForm
        submitLabel="Lưu danh mục"
        initialValues={{ name: "", type: firstParam(params.type) === "income" ? "income" : "expense" }}
        onSubmit={async (values) => {
          try {
            await create(values);
            showSuccess("Đã thêm danh mục");
            router.back();
          } catch (error) {
            showError(errorMessage(error, "Không thể tạo danh mục"));
          }
        }}
      />
    </>
  );
}
