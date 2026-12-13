import { api, getApiObject } from "./client";

export interface AutoAllocateSetting {
  enabled: boolean;
  categoryIds: string[];
}

export async function fetchAutoAllocate() {
  const response = await api.get("/settings/auto-allocate");
  return getApiObject<AutoAllocateSetting>(response.data, ["setting"]);
}

export async function saveAutoAllocate(value: AutoAllocateSetting) {
  const response = await api.put("/settings/auto-allocate", value);
  return getApiObject<AutoAllocateSetting>(response.data, ["setting"]);
}
