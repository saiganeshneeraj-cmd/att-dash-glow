export const DEFAULT_LOG_START_DATE = "2026-12-01";
export const CLASS_START_DATE_DEFAULT_VERSION = 1;

export function needsClassStartDateMigration(saved: unknown, version: unknown): boolean {
  return saved === "2026-06-15" && !(typeof version === "number" && version >= CLASS_START_DATE_DEFAULT_VERSION);
}

export function classStartDateFor(saved: unknown, version: unknown): string {
  return needsClassStartDateMigration(saved, version) ? DEFAULT_LOG_START_DATE : logStartDateFor(saved);
}

export function logStartDateFor(saved: unknown): string {
  return typeof saved === "string" && saved ? saved : DEFAULT_LOG_START_DATE;
}

export function cleanTimetableSubject(subject: unknown): string {
  if (typeof subject !== "string") return "";
  return /^h\s*&?\s*m$/i.test(subject.trim()) ? "" : subject;
}

// Keep slot indices stable: removed subjects become free periods, not deleted columns.
export function cleanTimetable<T extends Record<string, string[]>>(rows: T): T {
  return Object.fromEntries(Object.entries(rows).map(([day, row]) => [day, row.map(cleanTimetableSubject)])) as T;
}