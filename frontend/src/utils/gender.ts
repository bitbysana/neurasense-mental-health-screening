export const GENDER_OPTIONS = ["M", "F", "O"];

const GENDER_LABELS: Record<string, string> = {
  M: "Male",
  F: "Female",
  O: "Other",
};

export const getGenderLabel = (value?: string | null) => GENDER_LABELS[value ?? ""] ?? value ?? "";
