import axios from "axios";

const firstText = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return firstText(value[0]);
  if (value && typeof value === "object") return firstText(Object.values(value)[0]);
  return "";
};

export const getErrorMessage = (error: unknown, fallback: string) => {
  if (!axios.isAxiosError(error)) return fallback;

  const body = error.response?.data;
  return firstText(body?.error) || firstText(body?.data) || firstText(body?.message) || fallback;
};
