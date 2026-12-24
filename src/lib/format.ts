export function formatMeetingDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function agendaItems(agenda: string): string[] {
  return agenda
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^(?:[-*+]|\d+[.)])\s+/.test(line))
    .map((line) => line.replace(/^(?:[-*+]|\d+[.)])\s+/, ""))
    .map((line) => line.replace(/[*_`[\]]/g, "").trim())
    .filter((line) => line.length > 0);
}

export function plainPreview(markdown: string, limit: number): string {
  const text = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^(?:[-*+]|\d+[.)])\s+/gm, "")
    .replace(/[*_`>[\]]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > limit ? `${text.slice(0, limit).trimEnd()}...` : text;
}

export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return value;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
