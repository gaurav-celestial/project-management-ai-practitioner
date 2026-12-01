import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  DEFAULT_PRIORITY,
  MAX_TASK_LENGTH,
  PRIORITIES,
  isPriority,
  validateTaskName,
  type Priority,
} from '../utils/taskUtils';
import './TaskForm.css';

interface TaskFormProps {
  onAddTask: (name: string, priority: Priority) => void;
}

export default function TaskForm({ onAddTask }: TaskFormProps) {
  const [input, setInput] = useState('');
  const [priority, setPriority] = useState<Priority>(DEFAULT_PRIORITY);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validateTaskName(input)) {
      onAddTask(input.trim(), priority);
      setInput('');
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => setInput(e.target.value);

  const handlePriorityChange = (e: ChangeEvent<HTMLSelectElement>) => {
    if (isPriority(e.target.value)) setPriority(e.target.value);
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Add a new task..."
        aria-label="New task name"
        value={input}
        onChange={handleChange}
        className="task-input"
        maxLength={MAX_TASK_LENGTH}
      />
      <select
        className="priority-select"
        aria-label="New task priority"
        value={priority}
        onChange={handlePriorityChange}
      >
        {PRIORITIES.map(p => (
          <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
        ))}
      </select>
      <button type="submit" className="add-btn" disabled={!validateTaskName(input)}>
        + Add Task
      </button>
    </form>
  );
}
