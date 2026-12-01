import { useState } from "react";
import { Plus, RotateCcw, Undo2, Redo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { QuickAction, QuickState } from "@/lib/quick-attendance";

export function QuickForm({ state, onAction }: { state: QuickState; onAction: (action: QuickAction) => void }) {
  const [heldToday, setHeldToday] = useState("");
  const [attendedToday, setAttendedToday] = useState("");
  const held = Number(heldToday || 0);
  const attended = Number(attendedToday || 0);
  const invalid = !Number.isInteger(held) || !Number.isInteger(attended) || held < 0 || attended < 0 || attended > held;
  return (
    <div className="glass p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Quick Entry</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" title="Undo Quick change" aria-label="Undo Quick change" disabled={!state.quickHistory.past.length} onClick={() => onAction({ type: "undo" })}><Undo2 /></Button>
          <Button variant="outline" size="icon" title="Redo Quick change" aria-label="Redo Quick change" disabled={!state.quickHistory.future.length} onClick={() => onAction({ type: "redo" })}><Redo2 /></Button>
          <Button variant="outline" onClick={() => {
            if (!window.confirm("Reset Quick totals to zero? You can undo this. Your timetable and daily log will not change.")) return;
            onAction({ type: "reset" }); setHeldToday(""); setAttendedToday("");
          }}><RotateCcw />Reset</Button>
        </div>
      </div>
      <form className="mt-6" onSubmit={(event) => {
        event.preventDefault();
        if (invalid || held === 0) return;
        onAction({ type: "add", held, attended });
        setHeldToday(""); setAttendedToday("");
      }}>
        <h3 className="text-sm font-semibold text-foreground">Today</h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <QuickNumberField label="Classes Held Today" value={heldToday} onChange={setHeldToday} />
          <QuickNumberField label="Classes Attended Today" value={attendedToday} onChange={setAttendedToday} />
        </div>
        {invalid && <p role="alert" className="mt-3 text-sm text-destructive">Use whole numbers of 0 or more. Attended cannot exceed held.</p>}
        <Button type="submit" className="mt-4" disabled={invalid || held === 0}><Plus />Add</Button>
      </form>
      <div className="mt-6 border-t border-border pt-5">
        <h3 className="text-sm font-semibold text-foreground">Cumulative totals</h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <QuickNumberField label="Total Classes Held" value={state.quick.total || ""} onChange={(value) => onAction({ type: "edit", field: "total", value: Number(value) })} />
          <QuickNumberField label="Total Classes Attended" value={state.quick.attended || ""} max={state.quick.total} onChange={(value) => onAction({ type: "edit", field: "attended", value: Number(value) })} />
        </div>
      </div>
    </div>
  );
}

function QuickNumberField({ label, value, onChange, max }: { label: string; value: string | number; onChange: (value: string) => void; max?: number }) {
  return <label className="block min-w-0">
    <span className="text-xs font-semibold text-muted-foreground">{label}</span>
    <input type="number" inputMode="numeric" min={0} step={1} max={max} placeholder="0" value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full min-w-0 rounded-lg border border-border bg-input px-4 py-3 text-2xl font-semibold text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/40" />
  </label>;
}