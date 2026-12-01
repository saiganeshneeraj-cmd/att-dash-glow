import { Undo2, Redo2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SemesterControls({ section, canUndo, canRedo, onUndo, onRedo, onReset }: {
  section: "Quick" | "Timetable";
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
}) {
  return <div role="group" aria-label={`${section} Semester Controls`} className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-primary/30 pb-4">
    <h3 className="text-sm font-bold text-primary">Semester Controls</h3>
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="icon" aria-label={`Undo ${section} change`} title={`Undo ${section} change`} disabled={!canUndo} onClick={onUndo}><Undo2 /></Button>
      <Button variant="outline" size="icon" aria-label={`Redo ${section} change`} title={`Redo ${section} change`} disabled={!canRedo} onClick={onRedo}><Redo2 /></Button>
      <Button variant="destructive" className="max-w-full whitespace-normal" onClick={onReset}><RotateCcw />New Semester Reset</Button>
    </div>
  </div>;
}