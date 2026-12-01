import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_LOG_START_DATE, CLASS_START_DATE_DEFAULT_VERSION, classStartDateFor, needsClassStartDateMigration, cleanTimetable, cleanTimetableSubject, logStartDateFor } from "./timetable-defaults";
import { PRESETS, cleanPresetTimetable, buildCustomSection, saveCustomSection } from "./presets";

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
  it("uses December 1, 2026 for missing Class Start Dates while preserving manual dates", () => {
    assert.equal(classStartDateFor(undefined, undefined), "2026-12-01");
    assert.equal(classStartDateFor("2026-06-15", CLASS_START_DATE_DEFAULT_VERSION), "2026-06-15");
  });
  it("automatically replaces the legacy saved June 15 Class Start Date once", () => {
    assert.equal(classStartDateFor("2026-06-15", undefined), "2026-12-01");
    assert.equal(classStartDateFor("2026-06-15", 0), "2026-12-01");
    assert.equal(needsClassStartDateMigration("2026-06-15", undefined), true);
    assert.equal(needsClassStartDateMigration("2026-06-15", 1), false);
    assert.equal(classStartDateFor("2026-07-10", undefined), "2026-07-10");
  });
  it("saves and updates independent custom department timetables without mutating other sections", () => {
    const builtin = PRESETS[0];
    if (!builtin) throw new Error("Missing AIML preset");
    const custom = buildCustomSection({ ...builtin, id: "custom-cse", label: " CSE - Sec A ", periods: ["10:00-11:00", "11:00-12:00"], rows: { ...builtin.rows, Mon: [" DBMS ", "Networks"] } });
    assert.equal(custom.label, "CSE - Sec A");
    assert.deepEqual(custom.rows.Mon, ["DBMS", "Networks"]);
    assert.ok(Object.values(custom.rows).every((row) => row.length === 2));
    const list = saveCustomSection([], custom);
    const updated = saveCustomSection(list, { ...custom, rows: { ...custom.rows, Mon: ["AI", "Networks"] } });
    assert.equal(updated.length, 1);
    assert.deepEqual(updated[0]?.rows.Mon, ["AI", "Networks"]);
    assert.deepEqual(list[0]?.rows.Mon, ["DBMS", "Networks"]);
    assert.deepEqual(builtin.rows.Mon, ["DV", "DV", "OS", "OS", "BDA", "BDA", "TPWI", "TPWI"]);
    assert.throws(() => buildCustomSection({ ...custom, label: " " }));
    assert.throws(() => buildCustomSection({ ...custom, periods: [] }));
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