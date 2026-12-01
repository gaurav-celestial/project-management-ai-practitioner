export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  name: string;
  completed: boolean;
  createdAt: string; // ISO 8601
  priority: TaskPriority;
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
    return data.filter(
      (t): t is Task =>
        !!t &&
        typeof t.id === 'string' &&
        typeof t.name === 'string' &&
        typeof t.completed === 'boolean' &&
        typeof t.createdAt === 'string' &&
        (t.priority === undefined || ['low', 'medium', 'high'].includes(t.priority)),
    ).map(t => ({
      ...t,
      priority: (t.priority || 'medium') as TaskPriority,
    }));
  } catch {
    return [];
  }
};
