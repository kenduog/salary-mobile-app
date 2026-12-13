import axios, { isAxiosError } from "axios";

import { API_BASE_URL } from "../constants/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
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

const SERVER_MESSAGES: [RegExp, string][] = [
  [/category is being used/i, "Danh mục đang được dùng cho giao dịch nên không thể xóa"],
  [/debt person already has debts/i, "Người này đang có công nợ nên không thể xóa"],
  [/category does not exist|category not found/i, "Danh mục không tồn tại hoặc đã bị xóa"],
  [/debt person does not exist|debt person not found/i, "Người công nợ không tồn tại hoặc đã bị xóa"],
  [/route not found/i, "Server chưa hỗ trợ tính năng này – cần cập nhật server"],
  [/withdrawal exceeds fund balance/i, "Số tiền rút vượt quá số dư của quỹ"],
  [/fund entry not found/i, "Lịch sử nạp/rút không tồn tại"],
  [/fund not found/i, "Quỹ không tồn tại hoặc đã bị xóa"],
  [/debt not found/i, "Công nợ không tồn tại hoặc đã bị xóa"],
  [/transaction not found/i, "Giao dịch không tồn tại hoặc đã bị xóa"],
  [/already been fully repaid/i, "Khoản nợ này đã được trả hết"],
  [/must not exceed the remaining/i, "Số tiền trả vượt quá số còn lại"],
  [/amount must be greater than 0/i, "Số tiền phải lớn hơn 0"],
  [/amount must be zero or greater/i, "Số tiền không được âm"],
  [/duplicate key|E11000|already exists/i, "Tên này đã tồn tại"],
  [/must be a valid date/i, "Ngày không hợp lệ"]
];

function translateMessage(message: string) {
  for (const [pattern, translated] of SERVER_MESSAGES) {
    if (pattern.test(message)) {
      return translated;
    }
  }
  return message;
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    if (error.code === "ECONNABORTED") {
      return "Máy chủ phản hồi quá lâu, vui lòng thử lại";
    }

    if (!error.response) {
      return "Không kết nối được máy chủ. Kiểm tra mạng và thử lại";
    }

    const responseData = error.response.data;
    const responseMessage =
      typeof responseData?.message === "string"
        ? responseData.message
        : typeof responseData?.error === "string"
          ? responseData.error
          : isRecord(responseData?.data) && typeof responseData.data.message === "string"
            ? responseData.data.message
            : null;

    if (responseMessage) {
      return translateMessage(responseMessage);
    }

    if (error.response.status >= 500) {
      return "Máy chủ đang gặp sự cố, vui lòng thử lại sau";
    }

    return fallback;
  }

  if (error instanceof Error && error.message) {
    return translateMessage(error.message);
  }

  return fallback;
}

/** Ném lỗi đã được dịch sang tiếng Việt để UI hiển thị trực tiếp. */
export function toAppError(error: unknown, fallback: string) {
  return new Error(getApiErrorMessage(error, fallback));
}
