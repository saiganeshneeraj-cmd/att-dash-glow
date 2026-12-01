// Serialize account writes, dropping queued snapshots superseded by newer edits.
export function createStateSyncQueue() {
  let revision = 0;
  let tail: Promise<void> = Promise.resolve();
  return {
    invalidate: () => ++revision,
    isCurrent: (candidate: number) => candidate === revision,
    enqueue(candidate: number, operation: () => Promise<void>) {
      const result = tail.then(async () => {
        if (candidate === revision) await operation();
      });
      tail = result.catch(() => {});
      return result;
    },
  };
}