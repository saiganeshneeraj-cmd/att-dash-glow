import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_LOG_START_DATE, cleanTimetable, cleanTimetableSubject, logStartDateFor } from "./timetable-defaults";
import { PRESETS, cleanPresetTimetable } from "./presets";

describe("Daily Log defaults and timetable cleanup", () => {
  it("defaults new, missing, and reset logging dates to December 1, 2026", () => {
    assert.equal(DEFAULT_LOG_START_DATE, "2026-12-01");
    assert.equal(logStartDateFor(undefined), "2026-12-01");
    assert.equal(logStartDateFor(null), "2026-12-01");
    assert.equal(logStartDateFor(""), "2026-12-01");
  });
  it("preserves manually chosen saved logging dates", () => {
    assert.equal(logStartDateFor("2026-06-15"), "2026-06-15");
    assert.equal(logStartDateFor("2026-12-02"), "2026-12-02");
  });
  it("clears H&M and HM variants without touching unrelated subjects", () => {
    for (const subject of ["H&M", "HM", " H & M ", "hm"]) assert.equal(cleanTimetableSubject(subject), "");
    assert.equal(cleanTimetableSubject("OS"), "OS");
    assert.equal(cleanTimetableSubject("HML"), "HML");
  });
  it("turns removed subjects into free slots without shifting neighboring classes or marks", () => {
    const original = { Mon: ["OS", "H&M", "DV LAB", "HM", "RL"] };
    assert.deepEqual(cleanTimetable(original), { Mon: ["OS", "", "DV LAB", "", "RL"] });
    assert.deepEqual(original.Mon, ["OS", "H&M", "DV LAB", "HM", "RL"]);
  });
  it("removes H&M from all four built-in AIML timetables while keeping eight periods per day", () => {
    assert.equal(PRESETS.length, 4);
    for (const preset of PRESETS) {
      for (const row of Object.values(preset.rows)) {
        assert.equal(row.length, 8);
        assert.ok(row.every((subject) => subject !== "H&M" && subject !== "HM"));
      }
      assert.deepEqual(preset.rows.Tue.slice(6), ["", ""]);
      assert.deepEqual(preset.rows.Thu.slice(6), ["", ""]);
    }
  });
  it("cleans custom and imported preset copies without changing identity or period times", () => {
    const builtin = PRESETS[0];
    if (!builtin) throw new Error("Missing AIML preset");
    const preset = { ...builtin, id: "custom", rows: { ...builtin.rows, Mon: ["OS", "HM", "DV"] } };
    const cleaned = cleanPresetTimetable(preset);
    assert.deepEqual(cleaned.rows.Mon, ["OS", "", "DV"]);
    assert.equal(cleaned.id, "custom");
    assert.deepEqual(cleaned.periods, preset.periods);
  });
});