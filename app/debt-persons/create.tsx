import { router } from "expo-router";

import { PersonForm } from "@/src/components/forms/NameForm";
import { ModalCancel } from "@/src/components/ModalCancel";
import { useDebtPersonStore } from "@/src/store/useDebtPersonStore";
import { errorMessage, showError, showSuccess } from "@/src/utils/toast";

export default function CreateDebtPersonScreen() {
  const create = useDebtPersonStore((state) => state.create);

  return (
    <>
      <ModalCancel />
      <PersonForm
        initialName=""
        submitLabel="Lưu"
        onSubmit={async (values) => {
          try {
            await create(values);
            showSuccess("Đã thêm người");
            router.back();
          } catch (error) {
            showError(errorMessage(error, "Không thể thêm người"));
          }
        }}
      />
    </>
  );
}
