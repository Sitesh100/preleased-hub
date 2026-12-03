// API dates are ISO strings; show them as "3 Dec 2026".
export function listedDate(value: unknown): string {
  const d = new Date(String(value ?? ""));
  return value && !Number.isNaN(d.getTime())
    ? d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : "Recently listed";
}
