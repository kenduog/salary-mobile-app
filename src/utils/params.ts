/** expo-router có thể trả về string | string[] cho params. */
export function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
