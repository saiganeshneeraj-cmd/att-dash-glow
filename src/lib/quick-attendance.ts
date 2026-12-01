export interface QuickData { total: number; attended: number }
export interface QuickHistory { past: QuickData[]; future: QuickData[] }
export interface QuickState { quick: QuickData; quickHistory: QuickHistory; quickUpdatedAt: number }
export type QuickAction =
  | { type: "add"; held: number; attended: number }
  | { type: "edit"; field: keyof QuickData; value: number }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "semester-reset" };

const count = (value: number) => Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
export function normalizeQuick(raw?: Partial<QuickData> | null): QuickData {
  const total = count(raw?.total ?? 0);
  return { total, attended: Math.min(total, count(raw?.attended ?? 0)) };
}
export function normalizeQuickState(raw?: Partial<QuickState> | null): QuickState {
  const stack = (entries?: QuickData[]) => Array.isArray(entries) ? entries.slice(-25).map(normalizeQuick) : [];
  return {
    quick: normalizeQuick(raw?.quick),
    quickHistory: { past: stack(raw?.quickHistory?.past), future: stack(raw?.quickHistory?.future) },
    quickUpdatedAt: count(raw?.quickUpdatedAt ?? 0),
  };
}

export function updateQuick<T extends QuickState>(state: T, action: QuickAction, now = Date.now()): T {
  const { quick, quickHistory: history } = state;
  let next: QuickData;
  let nextHistory: QuickHistory;
  if (action.type === "semester-reset") {
    next = { total: 0, attended: 0 };
    nextHistory = { past: [quick], future: [] };
  } else if (action.type === "undo") {
    const previous = history.past.at(-1);
    if (!previous) return state;
    next = previous;
    nextHistory = { past: history.past.slice(0, -1), future: [quick, ...history.future].slice(0, 25) };
  } else if (action.type === "redo") {
    const following = history.future[0];
    if (!following) return state;
    next = following;
    nextHistory = { past: [...history.past, quick].slice(-25), future: history.future.slice(1) };
  } else {
    if (action.type === "add") {
      if (!Number.isInteger(action.held) || !Number.isInteger(action.attended) || action.held <= 0 || action.attended < 0 || action.attended > action.held) return state;
      next = { total: quick.total + action.held, attended: quick.attended + action.attended };
    } else {
      next = normalizeQuick({ ...quick, [action.field]: action.value });
    }
    if (next.total === quick.total && next.attended === quick.attended) return state;
    nextHistory = { past: [...history.past, quick].slice(-25), future: [] };
  }
  return { ...state, quick: next, quickHistory: nextHistory, quickUpdatedAt: Math.max(now, state.quickUpdatedAt + 1) };
}

// A delayed account read must not replace newer local Quick edits or their undo stacks.
export function reconcileQuick<T extends QuickState>(local: T, remote: T): T {
  return local.quickUpdatedAt > remote.quickUpdatedAt
    ? { ...remote, quick: local.quick, quickHistory: local.quickHistory, quickUpdatedAt: local.quickUpdatedAt }
    : remote;
}