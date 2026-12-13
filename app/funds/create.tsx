import { router, Stack, useLocalSearchParams } from "expo-router";

import { FundForm } from "@/src/components/forms/FundForm";
import { ModalCancel } from "@/src/components/ModalCancel";
import { useFundStore } from "@/src/store/useFundStore";
import { errorMessage, showError, showSuccess } from "@/src/utils/toast";

export default function CreateFundScreen() {
  const create = useFundStore((state) => state.create);
  const kind = useLocalSearchParams<{ kind?: string }>().kind === "budget" ? "budget" : "saving";

  return (
    <>
      <ModalCancel />
      {kind === "budget" ? <Stack.Screen options={{ title: "Tạo ngân sách" }} /> : null}
      <FundForm
        submitLabel="Tạo quỹ"
        initialValues={{
          name: "",
          kind,
          categoryIds: [],
          icon: kind === "budget" ? "fast-food" : "wallet",
          color: kind === "budget" ? "#EA580C" : "#0F766E",
          targetAmount: 0,
          targetDate: null,
          allocationPercent: 0,
          note: ""
        }}
        onSubmit={async (payload) => {
          try {
            await create(payload);
            showSuccess(payload.kind === "budget" ? "Đã tạo ngân sách" : "Đã tạo quỹ");
            router.back();
          } catch (error) {
            showError(errorMessage(error, "Không thể tạo quỹ"));
          }
        }}
      />
    </>
  );
}
