# BEFORE vs AFTER: effect of repository context files

Same task in both runs: *add task priority filtering to the project-management app*.

| | BEFORE | AFTER |
|---|---|---|
| Branch | `feature/before-context` (commit `9c1cef6`) | `feature/after-context` (working tree, not yet committed) |
| Context given | None | `CLAUDE.md` + `docs/ai-context/task-priority-filtering.md` |
| Evidence file | `before.md` | `after.md` |

Diff sizes are measured against `main` and cover `src/` only; new files are counted separately.

## At a glance
| Metric | BEFORE | AFTER |
|---|---|---|
| Files touched in `src/` | 8 (all modified) | 7 modified + 2 new (`PriorityFilter.tsx/.css`) |
| Lines changed in modified `src/` files | +211 / -23 | +98 / -16 (plus the 2 new files) |
| Build (`tsc --noEmit && vite build`) | Pass | Pass |
| Bundle | 147.46 kB JS, 4.81 kB CSS | 146.90 kB JS, 4.25 kB CSS |
| Legacy-data migration | Partial (see below) | Complete |
| Unrequested layout changes | Yes | No |

## Differences in the code

### 1. Data model and helpers (`taskUtils.ts`)
- **BEFORE:** adds `TaskPriority` and an inline `['low','medium','high'].includes(...)` check inside `parseStoredTasks`. There is no reusable validator, and the priority list is hard-coded.
- **AFTER:** exports `PRIORITIES` as a const array, derives `Priority` from it, and adds `PriorityFilter`, `DEFAULT_PRIORITY`, `isPriority` and `filterTasksByPriority`. The valid values live in one place, and the type, the form options and the filter buttons all derive from it.

### 2. Backward compatibility (the biggest correctness difference)
- **BEFORE:** the guard still requires `priority === undefined || valid value`. A stored task with an invalid priority (for example a corrupted `"urgent"`) is dropped, so its data is silently lost on the next save. `before.md` says invalid data "falls back to medium", but the code does not do that.
- **AFTER:** a missing or invalid priority becomes `medium` and the task is kept, so no stored task is dropped over its priority. I checked this with a direct run: `["medium","high","medium"]` came back, and only the malformed entry was dropped.
- The context doc had flagged this as the main pitfall, so it was handled deliberately.

### 3. Where filtering happens
- **BEFORE:** `App.tsx` passes the unfiltered `tasks` plus a `priorityFilter` prop. `TaskList` filters inside its render, so the list component now knows about the filter and App's stats and the visible list are computed in different places.
- **AFTER:** `App.tsx` computes `visibleTasks` with `useMemo(filterTasksByPriority)` and passes it down. `TaskList` stays presentational and gets only a `filterActive` flag for the empty-state wording. This follows the repository rule that state and logic live in `App.tsx`.

### 4. Components and UI structure
- **BEFORE:** the filter UI is about 30 lines of inline JSX in `App.tsx`, repeating four near-identical buttons, with an `<h3>` heading. No `aria-pressed`, and no `role="group"` or group label.
- **AFTER:** a dedicated `PriorityFilter` component and CSS file. The buttons come from a loop over the option list, with `role="group"`, an `aria-label` and `aria-pressed`, which matches the repository's accessibility convention.
- **BEFORE** wraps the form's input in a new `.form-inputs` div and switches `.task-form` to a column layout, which restyles the existing form. **AFTER** adds only the `<select>` and a few CSS rules, leaving the layout alone.
- **BEFORE** adds a `.task-meta` wrapper in `TaskItem` and changes `.task-time` from block to inline. **AFTER** adds only the badge.
- **BEFORE** edits `App.css` (about 59 lines). **AFTER** doesn't touch it; the new CSS lives in the component files, following "one CSS file per component".

### 5. Type safety and conventions
- **BEFORE** uses `as TaskPriority` casts on the select value and in the parser. It also defaults `addTask(..., priority = 'medium')`, which adds a second default alongside the form's.
- **AFTER** narrows with the `isPriority` type guard, with no casts, and keeps `DEFAULT_PRIORITY` as the single default.
- Both use the functional-update and immutability patterns, and both pass the strict compiler options (`verbatimModuleSyntax`, unused locals).

### 6. Behavior differences
| Behavior | BEFORE | AFTER |
|---|---|---|
| Stats while a filter is active | Count all tasks | Count all tasks |
| Empty message | "No tasks with {priority} priority." | "No tasks match this priority." |
| Priority after submit | Resets to Medium | Keeps the last choice |
| Filter persisted | No | No |

The first two rows are equivalent; the last two are minor choices.

## What the context files changed
1. **Fewer unrequested changes.** BEFORE restyled the form layout and added a large block to `App.css`. AFTER stayed inside the existing structure.
2. **Better architecture fit.** Filtering moved to `App.tsx` and a new component followed the pattern, instead of putting logic in the list component and inline JSX in `App.tsx`.
3. **Hazard avoided.** The `localStorage` migration pitfall was spelled out, and the AFTER run keeps every stored task, whereas BEFORE can drop tasks with invalid priorities.
4. **More consistent code.** One source of truth for the priority values, a type guard in place of casts, and accessibility attributes in line with the rest of the app.
5. **A more accurate write-up.** `after.md` reports only what was verified and states what was not run.

## Caveats
- BEFORE is more compact in file count (no new component), but it concentrates more code in `App.tsx`. Raw line count isn't a quality measure here.
- Neither run was exercised in a browser; there is no test runner. Both were verified by the production build, and AFTER additionally by a direct check of the parser.
- AFTER's context included a task plan, so part of the difference comes from that plan and part from `CLAUDE.md`; the two effects aren't separated here.
- The AFTER changes are still uncommitted on `feature/after-context`, so the branch itself doesn't yet contain them or the context files.
