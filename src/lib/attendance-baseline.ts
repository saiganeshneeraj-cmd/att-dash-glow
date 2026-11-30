export interface AttendanceCounts {
  held: number;
  attended: number;
}

export interface BaselineData {
  overall: AttendanceCounts;
  subjects: Record<string, AttendanceCounts>;
}

export const emptyBaseline = (): BaselineData => ({
  overall: { held: 0, attended: 0 },
  subjects: {},
});

const cleanCount = (value: unknown): number => {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) && number >= 0 ? Math.floor(number) : 0;
};

export function normalizeCounts(raw: unknown): AttendanceCounts {
  const value = (raw ?? {}) as Partial<AttendanceCounts>;
  const held = cleanCount(value.held);
  return { held, attended: Math.min(held, cleanCount(value.attended)) };
}

export function normalizeBaseline(raw: unknown): BaselineData {
  const value = (raw ?? {}) as Partial<BaselineData>;
  const subjects: Record<string, AttendanceCounts> = {};
  if (value.subjects && typeof value.subjects === "object") {
    for (const [name, counts] of Object.entries(value.subjects)) {
      const trimmed = name.trim();
      if (trimmed) subjects[trimmed] = normalizeCounts(counts);
    }
  }
  return { overall: normalizeCounts(value.overall), subjects };
}

export function validateCounts(counts: AttendanceCounts): string | null {
  if (!Number.isInteger(counts.held) || !Number.isInteger(counts.attended) || counts.held < 0 || counts.attended < 0) {
    return "Use whole numbers of 0 or more.";
  }
  if (counts.attended > counts.held) return "Attended cannot be greater than held.";
  return null;
}

export function sumSubjectBaselines(subjects: Record<string, AttendanceCounts>): AttendanceCounts {
  let held = 0;
  let attended = 0;
  for (const counts of Object.values(subjects)) {
    held += counts.held;
    attended += counts.attended;
  }
  return { held, attended };
}

export function mergeCounts(baseline: AttendanceCounts, daily: AttendanceCounts): AttendanceCounts {
  return { held: baseline.held + daily.held, attended: baseline.attended + daily.attended };
}
