import { memo } from 'react';
import { formatDate, type Task } from '../utils/taskUtils';
import './TaskItem.css';

interface TaskItemProps {
  task: Task;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}

function TaskItem({ task, onDelete, onToggle }: TaskItemProps) {
  const priorityLabel = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);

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
          <div className="task-meta">
            <span className={`priority-badge priority-${task.priority}`}>{priorityLabel}</span>
            <span className="task-time">{formatDate(task.createdAt)}</span>
          </div>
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
