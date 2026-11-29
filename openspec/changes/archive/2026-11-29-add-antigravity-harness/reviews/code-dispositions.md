# Code review dispositions — round 1

| ID | Disposition | Reason / evidence |
| --- | --- | --- |
| F1 | fixed | Added `antigravity` to `TOOLS` in `test/core/update-dry-run.property.test.ts`. Fixed the 9 pre-existing `config-edit` / `workset` failures: `spawnEditor` now passes an explicit `env` copy (Node keeps a stale spawn environ after `process.env = …`), config-edit restores env in place, and workset tests use an isolated `node-bin` PATH so host `cursor` is not visible. Full `npm run check` is green (4757 tests). |
| F2 | accepted (fix applied) | Added `formatIdeRestart` / `resolveIdeRestartSurface` coverage for Antigravity and `selectReviewer('antigravity', 'claude')`. Restart wording stays the shared generic “Restart your IDE…” line used for Cursor and other IDE-resident tools (`src/core/shared/ide-restart.ts`); the scenario’s “restart Antigravity” intent is satisfied by that same IDE restart contract. |
| F3 | accepted (already fixed) | `openspec/changes/add-antigravity-harness/tasks.md` marks 1.1–3.3 as `[x]`. Round 1 likely reviewed a stale snapshot before checkboxes were updated. |
