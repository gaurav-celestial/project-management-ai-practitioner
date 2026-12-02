import { useState, type ChangeEvent, type FormEvent } from 'react';
import { MAX_TASK_LENGTH, validateTaskName, type TaskPriority } from '../utils/taskUtils';
import './TaskForm.css';

interface TaskFormProps {
  onAddTask: (name: string, priority: TaskPriority) => void;
}

export default function TaskForm({ onAddTask }: TaskFormProps) {
  const [input, setInput] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validateTaskName(input)) {
      onAddTask(input.trim(), priority);
      setInput('');
      setPriority('medium');
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => setInput(e.target.value);
  const handlePriorityChange = (e: ChangeEvent<HTMLSelectElement>) => setPriority(e.target.value as TaskPriority);

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="form-inputs">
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
          value={priority}
          onChange={handlePriorityChange}
          className="priority-select"
          aria-label="Task priority"
        >
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>
      </div>
      <button type="submit" className="add-btn" disabled={!validateTaskName(input)}>
        + Add Task
      </button>
    </form>
  );
}
