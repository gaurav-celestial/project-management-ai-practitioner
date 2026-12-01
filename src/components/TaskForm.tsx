import { useState, type ChangeEvent, type FormEvent } from 'react';
import { MAX_TASK_LENGTH, validateTaskName } from '../utils/taskUtils';
import './TaskForm.css';

interface TaskFormProps {
  onAddTask: (name: string) => void;
}

export default function TaskForm({ onAddTask }: TaskFormProps) {
  const [input, setInput] = useState('');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validateTaskName(input)) {
      onAddTask(input.trim());
      setInput('');
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => setInput(e.target.value);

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
      <button type="submit" className="add-btn" disabled={!validateTaskName(input)}>
        + Add Task
      </button>
    </form>
  );
}
