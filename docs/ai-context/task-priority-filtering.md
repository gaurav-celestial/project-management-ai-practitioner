# Task: Add task priority filtering

Read `/CLAUDE.md` first; its rules apply. This file covers only this feature.

## Goal
Let users assign a priority (low / medium / high) to each task and filter the visible task list by priority. Client-side only, persisted in `localStorage` like everything else.

## Scope
**In:** priority field on tasks, priority selector in the add form, priority badge on each item, a filter control above the list, stats/empty-state behavior under a filter.
**Out:** backend/API, new dependencies, sorting by priority (unless asked), editing priority after creation (unless asked — see Open questions), test framework setup.

## Design decisions

### 1. Data model (`src/utils/taskUtils.ts`)
- Add a union type, not an enum (`erasableSyntaxOnly`):
  ```ts
  export const PRIORITIES = ['low', 'medium', 'high'] as const;
  export type Priority = (typeof PRIORITIES)[number];
  export type PriorityFilter = Priority | 'all';
  export const DEFAULT_PRIORITY: Priority = 'medium';
  ```
- Add `priority: Priority` to `Task`.
- **Backward compatibility is mandatory.** Tasks already in users' `localStorage` have no `priority`. Do NOT make `parseStoredTasks` drop them. Instead, relax the guard so that a missing/invalid `priority` is normalized to `DEFAULT_PRIORITY` (map over the validated tasks and fill it in). Keep the other four field checks as they are.
- Add pure helpers here, not in components:
  - `isPriority(value: unknown): value is Priority`
  - `filterTasksByPriority(tasks: Task[], filter: PriorityFilter): Task[]` (returns `tasks` unchanged for `'all'`)

### 2. State and handlers (`src/App.tsx`)
- `addTask` signature becomes `(taskName: string, priority: Priority)`; set `priority` on the new task.
- Filter state lives in `App.tsx`: `const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all')`. It is UI state — **do not persist it** to `localStorage` and do not add it to the `tasks` storage key.
- Derive the visible list with `useMemo(() => filterTasksByPriority(tasks, priorityFilter), [tasks, priorityFilter])` and pass that to `TaskList`.
- Stats (Total / Completed / Remaining) continue to reflect **all** tasks, not the filtered view, so the numbers don't change when a filter is toggled. Keep `completedCount` computed from `tasks`.
- `deleteTask` / `toggleTask` stay id-based on the full `tasks` array — never operate on the filtered array's indexes.

### 3. Components
- `TaskForm.tsx`: add a `<select>` (`className="priority-select"`, `aria-label="New task priority"`) bound to local `useState<Priority>(DEFAULT_PRIORITY)`. Pass it as the second arg to `onAddTask`. Update `TaskFormProps.onAddTask` to `(name: string, priority: Priority) => void`. Reset priority to the default (or keep last choice — pick one and note it) after submit; the name input must still reset.
- New `src/components/PriorityFilter.tsx` + `PriorityFilter.css`: presentational, props `{ value: PriorityFilter; onChange: (v: PriorityFilter) => void }`. Render buttons or a `<select>` for All / Low / Medium / High with `aria-label="Filter tasks by priority"` (if buttons, use `aria-pressed`). No internal state. Render it in `App.tsx` between `<TaskForm>` and `<TaskList>`.
- `TaskItem.tsx`: show a badge, e.g. `<span className={`priority-badge priority-${task.priority}`}>{task.priority}</span>`. Keep `memo`; no new props needed, so `TaskItem`'s props and the `useCallback` stability are unaffected.
- `TaskList.tsx`: the empty state must distinguish "no tasks at all" from "no tasks match this filter". Add an optional prop (e.g. `filterActive?: boolean` or `emptyMessage?: string`) rather than reading filter state inside the list. Suggested copy for the filtered case: "No tasks match this priority."

### 4. Styling
Plain CSS, one file per component, kebab-case classes (`priority-select`, `priority-filter`, `priority-badge`, `priority-high` …). Match the existing color/spacing style in `TaskForm.css` / `TaskItem.css` — read them before writing new rules. Don't rely on color alone: the badge text carries the priority.

## Implementation order
1. `taskUtils.ts` types, constants, helpers, tolerant `parseStoredTasks`.
2. `App.tsx` handler + filter state + derived list.
3. `TaskForm.tsx` selector.
4. `TaskItem.tsx` badge + CSS.
5. `PriorityFilter` component + CSS, wire into `App.tsx`.
6. `TaskList.tsx` empty-state variant.
7. `npm run build` must pass (type check is the only automated check).

## Pitfalls specific to this feature
- Making `priority` required on `Task` and leaving the `parseStoredTasks` guard strict silently **deletes every existing user's tasks** on next load (and the save effect then overwrites storage). Verify the migration path.
- Passing the filtered list to `deleteTask`/`toggleTask` by index; use ids.
- Persisting or counting stats from the filtered list.
- Adding a new `onAddTask` param but not updating the `TaskFormProps` type (build will catch this).
- Unused imports/params fail the build (`noUnusedLocals`/`noUnusedParameters`).
- Using `enum` for priority; use the `as const` union above.
- Inline-creating callbacks passed to `TaskItem` (breaks `memo`); the filter doesn't need any new item props.

## Manual verification checklist (no test runner exists)
Run `npm run dev` and check:
- [ ] Pre-seed `localStorage['project_management_tasks']` with old-format tasks (no `priority`) → they load, show as medium, none lost.
- [ ] Add tasks at each priority; badge matches selection.
- [ ] Each filter shows only matching tasks; "All" shows everything.
- [ ] Toggle/delete while filtered affects the correct task.
- [ ] Stats unchanged by filter changes; empty-filter message appears when no matches, and the generic empty message when there are no tasks at all.
- [ ] Reload: tasks and priorities persist; filter resets to "All".
- [ ] Keyboard-operable and labelled controls.
- [ ] `npm run build` passes.

## Open questions (ask the user rather than guess)
- Should priority be editable after creation?
- Should the list be sorted by priority, or only filtered?
- Filter UI preference: button group vs. dropdown?
- Should the filter combine with a future completed/active filter? (Keep `filterTasksByPriority` composable.)
