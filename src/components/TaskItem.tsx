import { memo } from 'react';
import { formatDate, type Task } from '../utils/taskUtils';
import './TaskItem.css';

interface TaskItemProps {
  task: Task;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}

function TaskItem({ task, onDelete, onToggle }: TaskItemProps) {
  return (
    <div className={`task-item ${task.completed ? 'completed' : ''}`}>
      <div className="task-content">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
          className="task-checkbox"
          aria-label={`Mark "${task.name}" as ${task.completed ? 'incomplete' : 'complete'}`}
        />
        <div className="task-text">
          <p className="task-name">{task.name}</p>
          <span className="task-time">{formatDate(task.createdAt)}</span>
          <span className={`priority-badge priority-${task.priority}`}>{task.priority}</span>
        </div>
      </div>
      <button
        className="delete-btn"
        onClick={() => onDelete(task.id)}
        title="Delete task"
        aria-label={`Delete "${task.name}"`}
      >
        ✕
      </button>
    </div>
  );
}

export default memo(TaskItem);
