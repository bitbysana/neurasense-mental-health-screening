export type Severity = "severe" | "moderate" | "mild" | "normal";

const MAX_SCORES: Record<string, number> = {
  "PHQ-9": 27,
  "GAD-7": 21,
  PSS: 40,
  ISI: 28,
  "PCL-5": 80,
  "OCI-R": 72,
  ASRS: 6,
  MDQ: 13,
  SDS: 100,
  BAI: 63,
};

const SEVERITY_COLORS: Record<Severity, string> = {
  severe: "#ff6b6b",
  moderate: "#ffa502",
  mild: "#4facfe",
  normal: "#2ed573",
};

const SEVERITY_ICONS: Record<Severity, string> = {
  severe: "fas fa-exclamation-circle",
  moderate: "fas fa-chart-line",
  mild: "fas fa-smile",
  normal: "fas fa-check-circle",
};

export const getMaxScore = (test: string) => MAX_SCORES[test] ?? 100;

export const getScorePercent = (test: string, score: number) =>
  Math.min(100, Math.round((score / getMaxScore(test)) * 100));

export const getSeverity = (level?: string): Severity => {
  const band = (level ?? "").split("—")[0].toLowerCase();

  if (/critical|severe|severely|high/.test(band)) return "severe";
  if (/sub-threshold insomnia/.test(band)) return "mild";
  if (/moderate|positive|probable/.test(band)) return "moderate";
  if (/mild/.test(band)) return "mild";
  return "normal";
};

export const getSeverityColor = (level?: string) => SEVERITY_COLORS[getSeverity(level)];

export const getSeverityIcon = (level?: string) => SEVERITY_ICONS[getSeverity(level)];
