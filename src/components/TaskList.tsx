import TaskItem from './TaskItem';
import type { Task } from '../utils/taskUtils';
import './TaskList.css';

interface TaskListProps {
  tasks: Task[];
  onDeleteTask: (id: string) => void;
  onToggleTask: (id: string) => void;
  filterActive?: boolean;
}

export default function TaskList({ tasks, onDeleteTask, onToggleTask, filterActive = false }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <div className="task-list empty">
        <p className="empty-message">{filterActive ? 'No tasks match this priority.' : 'No tasks yet. Add one to get started!'}</p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onDelete={onDeleteTask}
          onToggle={onToggleTask}
        />
      ))}
    </div>
  );
}
