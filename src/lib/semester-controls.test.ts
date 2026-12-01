import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { reconcileSemester, semesterDetails, startNewSemester } from "./semester-controls";

const old: {
  startDate: string; logStartDate: string; periods: string[]; timetable: Record<string, string[]>;
  presetId: string; states: Record<string, string>; holidays: string[];
  baseline: { overall: { held: number; attended: number }; subjects: Record<string, { held: number; attended: number }> };
} = {
  startDate: "2026-06-15", logStartDate: "2026-06-15",
  periods: ["09:00-10:30"], timetable: { Mon: ["OS"] }, presetId: "aiml-a",
  states: { "2026-06-15__0": "missed" }, holidays: ["2026-06-16"],
  baseline: { overall: { held: 40, attended: 30 }, subjects: { OS: { held: 40, attended: 30 } } },
};
const fresh: typeof old = {
  startDate: "2026-12-02", logStartDate: "2026-12-02", periods: ["09:00-09:45"],
  timetable: { Mon: [""] }, presetId: "", states: {}, holidays: [],
  baseline: { overall: { held: 0, attended: 0 }, subjects: {} },
};

describe("Timetable new semester", () => {
  it("clears attendance marks, holidays, baselines, and both start dates while keeping the chosen timetable", () => {
    const next = semesterDetails(old, fresh, true);
    assert.deepEqual(next.states, {});
    assert.deepEqual(next.holidays, []);
    assert.deepEqual(next.baseline, { overall: { held: 0, attended: 0 }, subjects: {} });
    assert.equal(next.startDate, "2026-12-02");
    assert.equal(next.logStartDate, "2026-12-02");
    assert.deepEqual(next.timetable, { Mon: ["OS"] });
    assert.deepEqual(next.periods, ["09:00-10:30"]);
    assert.equal(next.presetId, "aiml-a");
  });
  it("clears the grid, period customization, and selected preset when keep-grid is unchecked", () => {
    assert.deepEqual(semesterDetails(old, fresh, false), fresh);
    assert.deepEqual(old.states, { "2026-06-15__0": "missed" });
  });
  it("retires old semester stacks, retains one exact recovery point, and preserves Quick and saved presets", () => {
    const snapshot = { detailed: old };
    const state = { detailed: old, detailedUpdatedAt: 10, dailyHistory: { past: [snapshot, snapshot], future: [snapshot] }, quick: { total: 20, attended: 15 }, customPresets: ["My section"] };
    const reset = startNewSemester(state, fresh, snapshot, 20);
    assert.deepEqual(reset.dailyHistory, { past: [snapshot], future: [] });
    assert.equal(reset.detailedUpdatedAt, 20);
    assert.deepEqual(reset.quick, { total: 20, attended: 15 });
    assert.deepEqual(reset.customPresets, ["My section"]);
    assert.deepEqual(reset.dailyHistory.past[0]?.detailed, old);
  });
  it("keeps a reset and its recovery history when delayed older account data arrives", () => {
    const snapshot = { detailed: old };
    const remote = { detailed: old, detailedUpdatedAt: 10, dailyHistory: { past: [snapshot], future: [] } };
    const reset = startNewSemester(remote, fresh, snapshot, 20);
    const restored = JSON.parse(JSON.stringify(reset)) as typeof reset;
    assert.deepEqual(reconcileSemester(restored, remote), reset);
    assert.deepEqual(reconcileSemester(remote, reset), reset);
  });
});