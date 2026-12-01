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
