# Project Management (task tracker)

Small client-side React + TypeScript app built with Vite. No backend, no API calls, no database — all persistence is browser `localStorage`.

## Commands
- `npm run dev` — Vite dev server
- `npm run build` — `tsc --noEmit && vite build` (this is the only type/lint check; run it before finishing any change)
- `npm run preview` — serve the production build
- **No test runner, linter, or formatter is configured.** Don't assume `npm test`/`npm run lint` exist. If tests are requested, Vitest + React Testing Library is the natural fit (not yet installed — ask before adding dependencies).

## Stack
- React 18 (function components + hooks only), TypeScript (`~7.0.2`), Vite 5, `@vitejs/plugin-react`. ESM (`"type": "module"`).
- Runtime deps are only `react` and `react-dom`. Keep it that way unless asked; no state library, router, or CSS framework.

## Structure
```
src/
  main.tsx            # entry; mounts <App/> into #app (not #root) inside StrictMode
  App.tsx             # owns ALL state (tasks) + localStorage persistence + handlers
  App.css
  components/         # TaskForm, TaskList, TaskItem — each with a sibling .css
  utils/taskUtils.ts  # Task type, constants, pure helpers (id, dates, validation, parsing)
```
`dist/` and `node_modules/` are build/install output — never edit them.

## Architecture rules
- **State lives in `App.tsx`**; components are presentational and receive data + callbacks via props (`onAddTask`, `onDeleteTask`, `onToggleTask`). Don't add local copies of task state or a second storage path.
- **Persistence**: single key `STORAGE_KEY = 'project_management_tasks'` in `App.tsx`. Load via lazy `useState(loadTasks)`; save in a `useEffect` on `[tasks]`. All `localStorage` access is wrapped in try/catch and must fail soft (fall back to in-memory).
- **Stored data is untrusted**: always read through `parseStoredTasks` (validates shape, drops bad entries). If you change the `Task` shape, update the `Task` interface AND the type guard in `parseStoredTasks`, and stay backward compatible with existing stored data (e.g. legacy non-ISO `createdAt` strings are tolerated by `formatDate`).
- State updates use functional form (`setTasks(prev => ...)`), immutably (spread/map/filter — never mutate). Handlers are wrapped in `useCallback` with `[]` deps; derived values use `useMemo`.
- Business logic/validation goes in `utils/taskUtils.ts` as pure functions, not inline in components. `validateTaskName` + `MAX_TASK_LENGTH` (500) are shared by the form's `maxLength`, button `disabled`, and submit guard — reuse, don't duplicate the limit.
- `Task` = `{ id: string; name: string; completed: boolean; createdAt: string /* ISO 8601 */ }`. Create ids with `generateTaskId()` and timestamps with `nowIso()`; display with `formatDate()` (never `toLocaleString` the raw value in components).

## Conventions
- Components: PascalCase files, `export default function Name`, props typed with a local `interface NameProps`. `TaskItem` is wrapped in `React.memo` — keep callback props stable (hence `useCallback` in App).
- Utils/functions/vars: camelCase; constants UPPER_SNAKE_CASE; handlers named `handleX` (internal) / `onX` (props).
- Imports: relative paths, type imports use inline `type` (required by `verbatimModuleSyntax`), e.g. `import { x, type Task } from ...`. Order: React, components, utils, CSS.
- Styling: plain CSS, one file per component imported by that component, kebab-case class names (`task-item`, `add-btn`), state modifiers as extra classes (`completed`, `empty`). No CSS-in-JS/modules/Tailwind.
- Accessibility: interactive controls carry `aria-label`s (include the task name for per-item actions). Preserve these when editing.
- Formatting: 2-space indent, single quotes, semicolons in most files (`main.tsx` omits them — match the file you're editing).

## TypeScript strictness gotchas (tsconfig)
- `noUnusedLocals` / `noUnusedParameters` are errors — remove unused imports/vars rather than leaving them.
- `erasableSyntaxOnly`: no `enum`, `namespace`, or constructor parameter properties; use `const` objects/union types.
- `verbatimModuleSyntax`: type-only imports must use `type`.
- `allowImportingTsExtensions` is on, but existing code imports without extensions — follow that.
- Note: `strict` is not explicitly enabled; still write code that would pass strict mode (no implicit `any`).

## Common mistakes to avoid
- Using index as a React `key` — use `task.id`.
- Reading `localStorage` outside try/catch, or trusting `JSON.parse` output without `parseStoredTasks`.
- Mounting target is `#app` in `index.html`, not `#root`.
- Introducing a backend/fetch layer, new dependency, or test framework without being asked.
- Editing generated output in `dist/`.
