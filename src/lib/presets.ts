// Pre-loaded college-section timetables. Add more sections here.
import { cleanTimetable } from "./timetable-defaults";
export type PresetTimetable = {
  id: string;
  label: string;
  meta?: string;
  periods: string[];
  rows: {
    Mon: string[]; Tue: string[]; Wed: string[]; Thu: string[]; Fri: string[]; Sat: string[];
  };
};

export function cleanPresetTimetable(preset: PresetTimetable): PresetTimetable {
  return { ...preset, rows: cleanTimetable(preset.rows) };
}

const AIML_PERIODS = [
  "09:00-09:45", "09:45-10:30", "10:30-11:15", "11:15-12:00",
  "01:30-02:15", "02:15-03:00", "03:00-03:45", "03:45-04:30",
];

// Helper: a subject that spans N periods → repeat it N times.
const span = (subject: string, n: number) => Array(n).fill(subject);
const row = (...blocks: [string, number][]) => blocks.flatMap(([s, n]) => span(s, n));

export const PRESETS: PresetTimetable[] = [
  {
    id: "aiml-a-3-4",
    label: "3/4 AIML - Sec A",
    meta: "2nd Sem · Room C-401 · w.e.f. 1-12-2026",
    periods: [...AIML_PERIODS],
    rows: {
      Mon: row(["DV", 2], ["OS", 2], ["BDA", 2], ["TPWI", 2]),
      Tue: row(["DV LAB", 4], ["OE-II", 2], ["", 2]),
      Wed: row(["RL", 2], ["SS(SS)", 2], ["BDA LAB", 4]),
      Thu: row(["SE", 2], ["DV", 2], ["OE-II", 2], ["", 2]),
      Fri: row(["BDA", 2], ["SE", 2], ["OS", 2], ["", 2]),
      Sat: row(["SS(QA)", 2], ["RL", 2], ["", 2], ["", 2]),
    },
  },
  {
    id: "aiml-b-3-4",
    label: "3/4 AIML - Sec B",
    meta: "2nd Sem · Room C-402 · w.e.f. 1-12-2026",
    periods: [...AIML_PERIODS],
    rows: {
      Mon: row(["DV LAB", 4], ["DV", 2], ["TPWI", 2]),
      Tue: row(["BDA", 2], ["DV", 2], ["OE-II", 2], ["", 2]),
      Wed: row(["RL", 2], ["OS", 2], ["SE", 2], ["", 2]),
      Thu: row(["SS(SS)", 2], ["BDA", 2], ["OE-II", 2], ["", 2]),
      Fri: row(["SS(QA)", 2], ["RL", 2], ["BDA LAB", 4]),
      Sat: row(["SE", 2], ["OS", 2], ["", 2], ["", 2]),
    },
  },
  {
    id: "aiml-c-3-4",
    label: "3/4 AIML - Sec C",
    meta: "2nd Sem · Room C-301 · w.e.f. 1-12-2026",
    periods: [...AIML_PERIODS],
    rows: {
      Mon: row(["SE", 2], ["DV", 2], ["BDA LAB", 4]),
      Tue: row(["RL", 2], ["OS", 2], ["OE-II", 2], ["", 2]),
      Wed: row(["DV", 2], ["TPWI", 2], ["OS", 2], ["SS(SS)", 2]),
      Thu: row(["BDA", 2], ["RL", 2], ["OE-II", 2], ["", 2]),
      Fri: row(["DV LAB", 4], ["SE", 2], ["", 2]),
      Sat: row(["BDA", 2], ["SS(QA)", 2], ["", 2], ["", 2]),
    },
  },
  {
    id: "aiml-d-3-4",
    label: "3/4 AIML - Sec D",
    meta: "2nd Sem · Room C-305 · w.e.f. 1-12-2026",
    periods: [...AIML_PERIODS],
    rows: {
      Mon: row(["RL", 2], ["DV", 2], ["OS", 2], ["", 2]),
      Tue: row(["SS(QA)", 2], ["RL", 2], ["OE-II", 2], ["", 2]),
      Wed: row(["DV LAB", 4], ["BDA", 2], ["SE", 2]),
      Thu: row(["BDA", 2], ["DV", 2], ["OE-II", 2], ["", 2]),
      Fri: row(["SE", 2], ["OS", 2], ["SS(SS)", 2], ["TPWI", 2]),
      Sat: row(["BDA LAB", 4], ["", 2], ["", 2]),
    },
  },
];
