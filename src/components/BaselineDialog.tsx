import { useEffect, useMemo, useState } from "react";
import {
  sumSubjectBaselines,
  validateCounts,
  type AttendanceCounts,
  type BaselineData,
} from "@/lib/attendance-baseline";

interface BaselineDialogProps {
  open: boolean;
  baseline: BaselineData;
  logStartDate: string;
  subjectNames: string[];
  onClose: () => void;
  onSave: (baseline: BaselineData, logStartDate: string) => void;
}

const inputClass = "mt-1 w-full rounded-xl border border-border bg-input px-3 py-2 text-sm font-semibold text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/40";

function CountInput({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="block min-w-0">
      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</span>
      <input
        type="number"
        min={0}
        step={1}
        value={value}
        onChange={(event) => onChange(event.target.value === "" ? 0 : Number(event.target.value))}
        className={inputClass}
      />
    </label>
  );
}

export function BaselineDialog({ open, baseline, logStartDate, subjectNames, onClose, onSave }: BaselineDialogProps) {
  const [draft, setDraft] = useState<BaselineData>(baseline);
  const [startDate, setStartDate] = useState(logStartDate);
  const [showSubjects, setShowSubjects] = useState(false);
  const [customSubject, setCustomSubject] = useState("");
  const [attemptedSave, setAttemptedSave] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDraft(baseline);
    setStartDate(logStartDate);
    setShowSubjects(Object.keys(baseline.subjects).length > 0);
    setCustomSubject("");
    setAttemptedSave(false);
  }, [open, baseline, logStartDate]);

  const names = useMemo(
    () => Array.from(new Set([...subjectNames, ...Object.keys(draft.subjects)].map((name) => name.trim()).filter(Boolean))).sort(),
    [subjectNames, draft.subjects],
  );
  const overallError = validateCounts(draft.overall);
  const subjectSum = sumSubjectBaselines(draft.subjects);
  const hasSubjectErrors = Object.values(draft.subjects).some((counts) => validateCounts(counts) !== null);
  const canSave = Boolean(startDate) && !overallError && !hasSubjectErrors;

  if (!open) return null;

  const updateOverall = (key: keyof AttendanceCounts, value: number) => {
    setDraft((current) => ({ ...current, overall: { ...current.overall, [key]: value } }));
  };
  const updateSubject = (name: string, key: keyof AttendanceCounts, value: number) => {
    setDraft((current) => ({
      ...current,
      subjects: {
        ...current.subjects,
        [name]: { ...(current.subjects[name] ?? { held: 0, attended: 0 }), [key]: value },
      },
    }));
  };
  const addCustomSubject = () => {
    const name = customSubject.trim();
    if (!name) return;
    setDraft((current) => ({
      ...current,
      subjects: { ...current.subjects, [name]: current.subjects[name] ?? { held: 0, attended: 0 } },
    }));
    setCustomSubject("");
  };
  const save = () => {
    setAttemptedSave(true);
    if (!canSave) return;
    const subjects = Object.fromEntries(
      Object.entries(draft.subjects).filter(([, counts]) => counts.held > 0 || counts.attended > 0),
    );
    const summed = sumSubjectBaselines(subjects);
    const overall = draft.overall.held === 0 && draft.overall.attended === 0 && summed.held > 0 ? summed : draft.overall;
    onSave({ overall, subjects }, startDate);
  };

  return (
    <div className="fixed inset-0 z-[130] flex items-start justify-center overflow-y-auto bg-background/85 p-3 backdrop-blur-md animate-fade-in sm:p-6" role="dialog" aria-modal="true" aria-labelledby="baseline-title">
      <div className="glass-neon my-auto w-full max-w-3xl rounded-3xl p-4 shadow-2xl animate-toast-in sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-primary">Late start · Direct totals</div>
            <h3 id="baseline-title" className="mt-1 text-xl font-bold text-foreground sm:text-2xl">Set your past attendance</h3>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">Enter what your college shows today, then log individual classes from your chosen date.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close baseline editor" className="rounded-full border border-border bg-card/60 px-3 py-1.5 text-sm text-muted-foreground transition hover:text-foreground">✕</button>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <label className="block rounded-2xl border border-border/70 bg-background/30 p-4">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Start daily logging from</span>
            <input type="date" value={startDate} max={new Date().toISOString().slice(0, 10)} onChange={(event) => setStartDate(event.target.value)} className={inputClass} />
            <span className="mt-2 block text-[11px] leading-relaxed text-muted-foreground">Earlier days stay represented by these totals instead of being guessed as attended or missed.</span>
            {attemptedSave && !startDate && <span className="mt-2 block text-xs text-destructive">Choose a start date.</span>}
          </label>

          <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground">Overall totals up to baseline</div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <CountInput label="Classes held" value={draft.overall.held} onChange={(value) => updateOverall("held", value)} />
              <CountInput label="Classes attended" value={draft.overall.attended} onChange={(value) => updateOverall("attended", value)} />
            </div>
            {attemptedSave && overallError && <p className="mt-2 text-xs text-destructive">{overallError}</p>}
            <p className="mt-2 text-[11px] text-muted-foreground">These totals power the main attendance ring and safety insights.</p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-border/70 bg-background/30 p-4">
          <button type="button" onClick={() => setShowSubjects((value) => !value)} className="flex w-full items-center justify-between gap-3 text-left">
            <span>
              <span className="block text-sm font-semibold text-foreground">Also enter subject-wise attendance <span className="font-normal text-muted-foreground">(optional)</span></span>
              <span className="mt-0.5 block text-[11px] text-muted-foreground">Add only the subjects you know; overall totals remain sufficient.</span>
            </span>
            <span className="text-primary">{showSubjects ? "−" : "+"}</span>
          </button>

          {showSubjects && (
            <div className="mt-4 animate-fade-in">
              <div className="space-y-2">
                {names.map((name) => {
                  const counts = draft.subjects[name] ?? { held: 0, attended: 0 };
                  const error = validateCounts(counts);
                  return (
                    <div key={name} data-subject={name} className="rounded-xl border border-border/60 bg-card/35 p-3">
                      <div className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[minmax(0,1fr)_120px_120px]">
                        <div className="col-span-2 min-w-0 pb-1 sm:col-span-1 sm:pb-2">
                          <div className="truncate text-sm font-semibold text-foreground" title={name}>{name}</div>
                          <div className="text-[10px] text-muted-foreground">Subject baseline</div>
                        </div>
                        <CountInput label="Held" value={counts.held} onChange={(value) => updateSubject(name, "held", value)} />
                        <CountInput label="Attended" value={counts.attended} onChange={(value) => updateSubject(name, "attended", value)} />
                      </div>
                      {attemptedSave && error && <p className="mt-1 text-[11px] text-destructive">{error}</p>}
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input value={customSubject} onChange={(event) => setCustomSubject(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addCustomSubject(); } }} placeholder="Custom subject name" className="min-w-0 flex-1 rounded-xl border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:border-primary" />
                <button type="button" onClick={addCustomSubject} disabled={!customSubject.trim()} className="rounded-xl border border-border bg-card/50 px-3 py-2 text-xs font-semibold text-foreground transition hover:border-primary disabled:opacity-40">+ Add subject</button>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/20 bg-primary/5 p-3">
                <span className="text-[11px] text-muted-foreground">Subject sum: <b className="text-foreground">{subjectSum.attended}/{subjectSum.held}</b></span>
                <button type="button" onClick={() => setDraft((current) => ({ ...current, overall: sumSubjectBaselines(current.subjects) }))} className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/20">Auto-sum into overall totals</button>
              </div>
              {attemptedSave && hasSubjectErrors && <p className="mt-2 text-xs text-destructive">Fix the highlighted subject totals before saving.</p>}
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="rounded-xl border border-border bg-card/50 px-5 py-2.5 text-sm font-semibold text-muted-foreground transition hover:text-foreground">Cancel</button>
          <button type="button" onClick={save} className="rounded-xl px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-lg transition hover:brightness-110" style={{ background: "var(--gradient-primary)" }}>Save totals</button>
        </div>
      </div>
    </div>
  );
}
