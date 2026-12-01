export interface SemesterState {
  detailed: unknown;
  detailedUpdatedAt: number;
  dailyHistory: { past: unknown[]; future: unknown[] };
}

export function semesterDetails<T extends { periods: string[]; timetable: unknown; presetId?: string | undefined }>(current: T, fresh: T, keepGrid: boolean): T {
  return keepGrid
    ? { ...fresh, periods: current.periods, timetable: current.timetable, presetId: current.presetId }
    : fresh;
}

export function startNewSemester<T extends SemesterState>(
  state: T,
  detailed: T["detailed"],
  snapshot: T["dailyHistory"]["past"][number],
  now = Date.now(),
): T {
  return {
    ...state,
    detailed,
    // Retire old semester history, retaining exactly one recovery point.
    dailyHistory: { past: [snapshot], future: [] },
    detailedUpdatedAt: Math.max(now, state.detailedUpdatedAt + 1),
  };
}

export function reconcileSemester<T extends SemesterState>(local: T, remote: T): T {
  return local.detailedUpdatedAt > remote.detailedUpdatedAt
    ? { ...remote, detailed: local.detailed, dailyHistory: local.dailyHistory, detailedUpdatedAt: local.detailedUpdatedAt }
    : remote;
}