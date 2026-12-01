import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { normalizeQuickState, reconcileQuick, updateQuick } from "./quick-attendance";

describe("Quick attendance", () => {
  it("adds every consecutive daily entry onto the latest totals", () => {
    let state = normalizeQuickState({ quick: { total: 40, attended: 30 } });
    for (let i = 0; i < 3; i++) state = updateQuick(state, { type: "add", held: 4, attended: 3 });
    assert.deepEqual(state.quick, { total: 52, attended: 39 });
    assert.equal(state.quickHistory.past.length, 3);
  });
  it("undoes and redoes cumulative totals and moves both history stacks", () => {
    const initial = normalizeQuickState({ quick: { total: 40, attended: 30 } });
    const added = updateQuick(initial, { type: "add", held: 4, attended: 2 });
    const undone = updateQuick(added, { type: "undo" });
    assert.deepEqual(undone.quick, initial.quick);
    assert.equal(undone.quickHistory.past.length, 0);
    assert.deepEqual(undone.quickHistory.future, [added.quick]);
    const redone = updateQuick(undone, { type: "redo" });
    assert.deepEqual(redone.quick, added.quick);
    assert.equal(redone.quickHistory.future.length, 0);
  });
  it("resets Quick only, clears redo, and allows undoing reset", () => {
    const state = { ...normalizeQuickState({ quick: { total: 40, attended: 30 } }), detailed: { unchanged: true } };
    const reset = updateQuick(state, { type: "reset" });
    assert.deepEqual(reset.quick, { total: 0, attended: 0 });
    assert.equal(reset.quickHistory.future.length, 0);
    assert.equal(reset.detailed, state.detailed);
    assert.deepEqual(updateQuick(reset, { type: "undo" }).quick, state.quick);
  });
  it("new additions after undo discard the redo branch", () => {
    const added = updateQuick(normalizeQuickState(), { type: "add", held: 4, attended: 3 });
    const undone = updateQuick(added, { type: "undo" });
    const branched = updateQuick(undone, { type: "add", held: 2, attended: 1 });
    assert.deepEqual(branched.quick, { total: 2, attended: 1 });
    assert.equal(branched.quickHistory.future.length, 0);
  });
  it("supports editable cumulative totals with reversible changes", () => {
    const state = normalizeQuickState({ quick: { total: 40, attended: 30 } });
    const edited = updateQuick(state, { type: "edit", field: "total", value: 20 });
    assert.deepEqual(edited.quick, { total: 20, attended: 20 });
    assert.deepEqual(updateQuick(edited, { type: "undo" }).quick, state.quick);
  });
  it("rejects invalid additions without changing totals or history", () => {
    const state = normalizeQuickState();
    for (const [held, attended] of [[0, 0], [2, 3], [-1, 0], [2.5, 1], [2, -1]]) {
      if (held === undefined || attended === undefined) throw new Error("Missing test counts");
      assert.equal(updateQuick(state, { type: "add", held, attended }), state);
    }
  });
  it("preserves totals and both history stacks across storage round trips", () => {
    const added = updateQuick(normalizeQuickState(), { type: "add", held: 4, attended: 3 });
    const undone = updateQuick(added, { type: "undo" });
    const restored = normalizeQuickState(JSON.parse(JSON.stringify(undone)));
    assert.deepEqual(restored, undone);
    assert.deepEqual(updateQuick(restored, { type: "redo" }).quick, added.quick);
  });
  it("does not let delayed stale account data overwrite newer local totals or undo history", () => {
    const remote = normalizeQuickState({ quick: { total: 40, attended: 30 } });
    const local = updateQuick(remote, { type: "add", held: 4, attended: 3 }, 100);
    assert.deepEqual(reconcileQuick(local, remote), local);
    assert.deepEqual(reconcileQuick(remote, local), local);
  });
});