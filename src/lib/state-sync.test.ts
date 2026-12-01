import { it } from "node:test";
import assert from "node:assert/strict";
import { createStateSyncQueue } from "./state-sync";

it("finishes an in-flight older write before saving the reset and skips superseded queued writes", async () => {
  const queue = createStateSyncQueue();
  const writes: string[] = [];
  let finishOld: (() => void) | undefined;
  const gate = new Promise<void>((resolve) => { finishOld = resolve; });
  const old = queue.enqueue(queue.invalidate(), async () => { await gate; writes.push("old semester"); });
  await Promise.resolve();
  const obsolete = queue.enqueue(queue.invalidate(), async () => { writes.push("obsolete edit"); });
  const reset = queue.enqueue(queue.invalidate(), async () => { writes.push("clean semester"); });
  if (!finishOld) throw new Error("No in-flight write to finish");
  finishOld();
  await Promise.all([old, obsolete, reset]);
  assert.deepEqual(writes, ["old semester", "clean semester"]);
});

it("continues saving a new reset after an older write fails", async () => {
  const queue = createStateSyncQueue();
  const failure = queue.enqueue(queue.invalidate(), async () => { throw new Error("Failed write"); });
  await assert.rejects(failure, /Failed write/);
  let stored = "old";
  await queue.enqueue(queue.invalidate(), async () => { stored = "reset"; });
  assert.equal(stored, "reset");
});