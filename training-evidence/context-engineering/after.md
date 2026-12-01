# After: task priority filtering (with context files)

Task: add task priority filtering to the project-management app, guided by `CLAUDE.md` and `docs/ai-context/task-priority-filtering.md`.

## Changes
| File | Change |
|---|---|
| `src/utils/taskUtils.ts` | Added `PRIORITIES`, `Priority`, `PriorityFilter`, `DEFAULT_PRIORITY`, `isPriority`, `filterTasksByPriority`; `Task.priority`; `parseStoredTasks` now defaults a missing or invalid priority to `medium` instead of dropping the task |
| `src/App.tsx` | `priorityFilter` state (not persisted), `visibleTasks` via `useMemo`, `addTask(name, priority)`; stats still use all tasks |
| `src/components/TaskForm.tsx` / `.css` | Priority `<select>` (`aria-label="New task priority"`), passed to `onAddTask` |
| `src/components/TaskItem.tsx` / `.css` | Priority badge (`priority-low/medium/high`) |
| `src/components/TaskList.tsx` | `filterActive` prop switches the empty message to "No tasks match this priority." |
| `src/components/PriorityFilter.tsx` / `.css` (new) | Presentational All/Low/Medium/High button group using `aria-pressed` |

## Decisions on the doc's open questions
- Priority is not editable after creation.
- Tasks are filtered, not sorted.
- The filter is a button group.

## Verification
- `npm run build` (`tsc --noEmit && vite build`): passed, 40 modules transformed.
- `parseStoredTasks` run directly on mixed input (old task with no priority, valid `high`, invalid priority, malformed entry): returned `["medium","high","medium"]` and dropped the malformed entry. `filterTasksByPriority` gave 1 for `high` and 3 for `all`. This confirms existing saved tasks are migrated, not lost.
- Not done: a browser run of the UI. There is no test runner, so the manual checklist in the context doc remains to be walked through.

## How the context files helped
- The migration pitfall from the context doc was handled up front.
- The changes follow the existing conventions: state in `App.tsx`, pure helpers in utils, inline `type` imports, one CSS file per component, and an `as const` union instead of an `enum`.
- There were no unused-variable or type errors on the first build.
