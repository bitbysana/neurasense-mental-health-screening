export const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(
  /\/+$/,
  "",
);

export const mediaUrl = (path?: string | null) => {
  if (!path) return "";
  return /^(https?:|blob:|data:)/.test(path) ? path : `${API_ORIGIN}${path}`;
};
