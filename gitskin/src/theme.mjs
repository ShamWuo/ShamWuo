export const FONT_SANS =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", Helvetica, Arial, sans-serif';
export const FONT_MONO =
  '"JetBrains Mono", "SFMono-Regular", ui-monospace, Consolas, "Liberation Mono", Menlo, monospace';

export const PALETTES = {
  dark: {
    mode: "dark",
    bg: "#09090B",
    surface: "#111114",
    surfaceAlt: "#16161A",
    border: "#27272A",
    borderStrong: "#3F3F46",
    text: "#FAFAFA",
    textSecondary: "#B4B4BC",
    textMuted: "#71717A",
    accent: "#FF6B1A",
    accentBright: "#FF8C38",
    accentDeep: "#C2410C",
    accentSoft: "rgba(255, 107, 26, 0.14)",
    accentText: "#09090B",
    pillBg: "#141418",
    pillBorder: "#2E2E34",
    pillText: "#FAFAFA",
    cardRidgeOpacity: 0.22,
    heat: ["#18181C", "#4A1E09", "#9A3412", "#EA580C", "#FF7B29"],
    heatStroke: "rgba(255,255,255,0.04)",
  },
  light: {
    mode: "light",
    bg: "#F8F7F4",
    surface: "#FFFFFF",
    surfaceAlt: "#F2F0EB",
    border: "#DFDDD7",
    borderStrong: "#18181B",
    text: "#09090B",
    textSecondary: "#47474F",
    textMuted: "#71717A",
    accent: "#EA580C",
    accentBright: "#FF6B1A",
    accentDeep: "#9A3412",
    accentSoft: "rgba(234, 88, 12, 0.10)",
    accentText: "#FFFFFF",
    pillBg: "#FFFFFF",
    pillBorder: "#D4D2CC",
    pillText: "#09090B",
    cardRidgeOpacity: 0.12,
    heat: ["#222226", "#5C2208", "#B43C09", "#F26419", "#FF9338"],
    heatStroke: "rgba(255,255,255,0.06)",
  },
};

export function getPalette(mode) {
  return mode === "light" ? PALETTES.light : PALETTES.dark;
}

export function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function wrapLines(text, maxChars = 48, maxLines = 3) {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const words = clean.split(" ");
  const lines = [];
  let cur = "";

  for (const word of words) {
    const candidate = cur ? `${cur} ${word}` : word;
    if (candidate.length <= maxChars) {
      cur = candidate;
    } else {
      if (cur) lines.push(cur);
      cur = word.length > maxChars ? word.slice(0, maxChars - 1) + "…" : word;
      if (lines.length === maxLines - 1) {
        // Fill remaining words into last line and truncate cleanly
        const rest = words.slice(words.indexOf(word)).join(" ");
        const finalLine =
          rest.length > maxChars ? rest.slice(0, maxChars - 1).trimEnd() + "…" : rest;
        lines.push(finalLine);
        return lines;
      }
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

export function formatNumber(n) {
  const num = Number(n) || 0;
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return String(num);
}

export function formatShortDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  return `${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
