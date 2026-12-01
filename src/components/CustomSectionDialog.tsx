import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { buildCustomSection, type PresetTimetable } from "@/lib/presets";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const inputClass = "w-full min-w-0 rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring";

export function CustomSectionDialog({ initial, onClose, onSave }: {
  initial: PresetTimetable;
  onClose: () => void;
  onSave: (section: PresetTimetable) => void;
}) {
  const [draft, setDraft] = useState(() => structuredClone(initial));
  const [error, setError] = useState("");
  const changePeriod = (index: number, value: string) => setDraft((current) => ({
    ...current, periods: current.periods.map((period, i) => i === index ? value : period),
  }));
  const removePeriod = (index: number) => setDraft((current) => ({
    ...current, periods: current.periods.filter((_, i) => i !== index),
    rows: Object.fromEntries(DAYS.map((day) => [day, current.rows[day].filter((_, i) => i !== index)])) as PresetTimetable["rows"],
  }));
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent overlayClassName="z-[120]" className="z-[121] max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-lg p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>{initial.label ? "Edit custom section" : "Add custom section"}</DialogTitle>
          <DialogDescription>Section timetable</DialogDescription>
        </DialogHeader>
        <form className="min-w-0 space-y-4" onSubmit={(event) => {
          event.preventDefault();
          try { onSave(buildCustomSection(draft)); } catch (issue) { setError(issue instanceof Error ? issue.message : "Unable to save section."); }
        }}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-2 text-sm">Section name
              <input autoFocus required aria-label="Section name" placeholder="3/4 CSE - Sec A" className={inputClass} value={draft.label} onChange={(event) => setDraft((current) => ({ ...current, label: event.target.value }))} />
            </label>
            <label className="space-y-2 text-sm">Department / room (optional)
              <input aria-label="Department / room" placeholder="CSE · Room C-201" className={inputClass} value={draft.meta ?? ""} onChange={(event) => setDraft((current) => ({ ...current, meta: event.target.value }))} />
            </label>
          </div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-medium">Weekly classes</h3>
            <Button type="button" variant="outline" size="sm" onClick={() => setDraft((current) => ({
              ...current, periods: [...current.periods, `P${current.periods.length + 1}`],
              rows: Object.fromEntries(DAYS.map((day) => [day, [...current.rows[day], ""]])) as PresetTimetable["rows"],
            }))}><Plus />Period</Button>
          </div>
          <div className="max-w-full overflow-x-auto pb-2">
            <table className="w-full border-separate border-spacing-1 text-sm">
              <thead><tr><th className="text-left">Day</th>{draft.periods.map((period, index) => (
                <th key={index} className="min-w-36 font-normal">
                  <div className="flex items-center gap-1">
                    <input aria-label={`Period ${index + 1} time`} required className={inputClass} value={period} onChange={(event) => changePeriod(index, event.target.value)} />
                    <Button type="button" variant="ghost" size="icon" title="Remove period" aria-label={`Remove period ${index + 1}`} disabled={draft.periods.length <= 1} onClick={() => removePeriod(index)}><Trash2 /></Button>
                  </div>
                </th>
              ))}</tr></thead>
              <tbody>{DAYS.map((day) => <tr key={day}><th className="pr-2 text-left font-medium">{day}</th>{draft.periods.map((_, index) => (
                <td key={index}><input aria-label={`${day} period ${index + 1} subject`} placeholder="Free" className={inputClass} value={draft.rows[day][index] ?? ""} onChange={(event) => {
                  const value = event.target.value;
                  setDraft((current) => ({ ...current, rows: { ...current.rows, [day]: current.rows[day].map((subject, i) => i === index ? value : subject) } }));
                }} /></td>
              ))}</tr>)}</tbody>
            </table>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit"><Save />Save section</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}