import AsyncStorage from "@react-native-async-storage/async-storage";

/** Lưu/đọc JSON cục bộ trên máy (web dùng localStorage). Lỗi đọc → trả về giá trị mặc định. */
export async function loadJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function saveJSON(key: string, value: unknown) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Bỏ qua: chỉ là tiện ích ghi nhớ, không ảnh hưởng dữ liệu chính.
  }
}
