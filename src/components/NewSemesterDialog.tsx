import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

export function NewSemesterDialog({ onClose, onReset }: { onClose: () => void; onReset: (keepGrid: boolean, startDate: string) => void }) {
  const [keepGrid, setKeepGrid] = useState(true);
  const [startDate, setStartDate] = useState(() => {
    const next = new Date();
    next.setDate(next.getDate() + 1);
    return next.toISOString().slice(0, 10);
  });
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent overlayClassName="z-[130] bg-background/85" className="z-[140] max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
      <DialogHeader>
        <DialogTitle>Start a new semester</DialogTitle>
        <DialogDescription>Clear attendance marks, holidays, baseline totals, and old semester history. Undo can restore the previous semester.</DialogDescription>
      </DialogHeader>
      <label className="flex items-center gap-3 text-sm text-foreground">
        <input type="checkbox" checked={keepGrid} onChange={(event) => setKeepGrid(event.target.checked)} className="h-4 w-4 accent-primary" />
        Keep timetable, period times, and selected preset
      </label>
      <p className="text-xs text-muted-foreground">Saved presets remain available. Uncheck to start with an empty timetable and default period times.</p>
      <label className="block text-sm font-medium text-foreground">
        First day of the new semester
        <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="mt-2 w-full rounded-lg border border-border bg-input px-3 py-2 text-foreground" />
      </label>
      <p className="text-xs text-muted-foreground">Scheduled days from this date count toward attendance, following your existing timetable settings.</p>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button variant="destructive" disabled={!/^\d{4}-\d{2}-\d{2}$/.test(startDate)} onClick={() => onReset(keepGrid, startDate)}>Confirm new semester</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}