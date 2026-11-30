import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mergeCounts, normalizeBaseline, sumSubjectBaselines, validateCounts } from "./attendance-baseline";

describe("late-start attendance baselines", () => {
  it("rejects attended counts greater than held counts", () => {
    assert.equal(validateCounts({ held: 10, attended: 11 }), "Attended cannot be greater than held.");
  });

  it("rejects negative and fractional counts", () => {
    assert.equal(validateCounts({ held: -1, attended: 0 }), "Use whole numbers of 0 or more.");
    assert.equal(validateCounts({ held: 10.5, attended: 5 }), "Use whole numbers of 0 or more.");
  });

  it("auto-sums subject baselines into overall totals", () => {
    assert.deepEqual(
      sumSubjectBaselines({ DL: { held: 20, attended: 15 }, NLP: { held: 12, attended: 10 } }),
      { held: 32, attended: 25 },
    );
  });

  it("adds baseline and daily totals without changing either input", () => {
    const baseline = { held: 40, attended: 30 };
    const daily = { held: 10, attended: 8 };
    assert.deepEqual(mergeCounts(baseline, daily), { held: 50, attended: 38 });
    assert.deepEqual(baseline, { held: 40, attended: 30 });
    assert.deepEqual(daily, { held: 10, attended: 8 });
  });

  it("normalizes saved data safely and clamps attended to held", () => {
    assert.deepEqual(
      normalizeBaseline({ overall: { held: 8, attended: 12 }, subjects: { DL: { held: 4, attended: 3 } } }),
      { overall: { held: 8, attended: 8 }, subjects: { DL: { held: 4, attended: 3 } } },
    );
  });
});
