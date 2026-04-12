import axios, { isAxiosError } from "axios";

import { API_BASE_URL } from "../constants/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json"
  }
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function getApiArray<T>(payload: unknown, keys: string[] = []) {
  const queue: unknown[] = [payload];
  const visited = new Set<unknown>();
  const candidateKeys = [...keys, "data", "items", "results", "rows"];

  while (queue.length) {
    const current = queue.shift();

    if (Array.isArray(current)) {
      return current as T[];
    }

    if (!isRecord(current) || visited.has(current)) {
      continue;
    }

    visited.add(current);

    for (const key of candidateKeys) {
      const value = current[key];

      if (Array.isArray(value)) {
        return value as T[];
      }

      if (isRecord(value)) {
        queue.push(value);
      }
    }

    for (const value of Object.values(current)) {
      if (Array.isArray(value)) {
        return value as T[];
      }
    }
  }

  return [];
}

export function getApiObject<T>(payload: unknown, keys: string[] = []) {
  if (!isRecord(payload)) {
    return payload as T;
  }

  const candidateKeys = [...keys, "data", "item", "result"];

  for (const key of candidateKeys) {
    const value = payload[key];

    if (isRecord(value)) {
      return value as T;
    }
  }

  return payload as T;
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    const responseData = error.response?.data;
    const responseMessage =
      typeof responseData?.message === "string"
        ? responseData.message
        : typeof responseData?.error === "string"
          ? responseData.error
          : isRecord(responseData?.data) && typeof responseData.data.message === "string"
            ? responseData.data.message
            : null;

    return responseMessage || error.message || fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}
