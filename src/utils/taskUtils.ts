export const PRIORITIES = ['low', 'medium', 'high'] as const;
export type Priority = (typeof PRIORITIES)[number];
export type PriorityFilter = Priority | 'all';
export const DEFAULT_PRIORITY: Priority = 'medium';

export const isPriority = (value: unknown): value is Priority =>
  typeof value === 'string' && (PRIORITIES as readonly string[]).includes(value);

export interface Task {
  id: string;
  name: string;
  completed: boolean;
  priority: Priority;
  createdAt: string; // ISO 8601
}

export const MAX_TASK_LENGTH = 500;

export const generateTaskId = (): string =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/** Timestamp stored in state/localStorage. */
export const nowIso = (): string => new Date().toISOString();

/** Display formatting. Legacy locale strings that can't be parsed are shown as-is. */
export const formatDate = (value: string): string => {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
};

export const validateTaskName = (name: string, maxLength: number = MAX_TASK_LENGTH): boolean => {
  const trimmed = name.trim();
  return trimmed.length > 0 && trimmed.length <= maxLength;
};

/** Safely restore tasks from untrusted storage data. */
export const parseStoredTasks = (raw: string | null): Task[] => {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data
      .filter(
        (t) =>
          !!t &&
          typeof t.id === 'string' &&
          typeof t.name === 'string' &&
          typeof t.completed === 'boolean' &&
          typeof t.createdAt === 'string',
      )
      // Tasks saved before priorities existed have no valid priority; default it.
      .map((t): Task => ({ ...t, priority: isPriority(t.priority) ? t.priority : DEFAULT_PRIORITY }));
  } catch {
    return [];
  }
};

export const countTasksByPriority = (tasks: Task[]): Record<PriorityFilter, number> => {
  const counts: Record<PriorityFilter, number> = { all: tasks.length, low: 0, medium: 0, high: 0 };
  for (const t of tasks) counts[t.priority] += 1;
  return counts;
};

export const filterTasksByPriority =(tasks: Task[], filter: PriorityFilter): Task[] =>
  filter === 'all' ? tasks : tasks.filter(t => t.priority === filter);
