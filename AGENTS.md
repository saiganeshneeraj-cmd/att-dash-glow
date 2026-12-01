<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Quick attendance actions use the pure reducer in `src/lib/quick-attendance.ts` with independent persisted history; atomic functional updates prevent stale consecutive additions and isolate timetable undo.
- Reconcile Quick cache and account data by its mutation timestamp, and defer account writes until initial reconciliation completes; delayed reads must not overwrite newer Quick edits.
- Render shared SemesterControls once at the top of each active tracker; new-semester resets replace the section's old history with one recovery snapshot and never mutate the other tracker.
- Reconcile timetable data and its undo history by a persisted mutation timestamp, including resets and Undo/Redo; delayed account reads must not restore an old semester.
- Serialize account writes through `src/lib/state-sync.ts` and skip superseded queued snapshots; an older in-flight write must finish before the latest reset is persisted.
- Centralize default logging dates and timetable cleanup in `src/lib/timetable-defaults.ts`; normalize persisted, imported, and preset schedules to free slots without shifting period indices or replacing manual dates.
- Version legacy Class Start Date migrations in detailed state and normalize every cache, import, account, and history path; sync migrated data after initial reconciliation so later manual dates remain authoritative.
- Edit custom sections in an isolated dialog draft and upsert browser-saved presets by stable ID; only saving applies a timetable through the existing undo and timestamp path, so cancelled edits cannot alter attendance.
