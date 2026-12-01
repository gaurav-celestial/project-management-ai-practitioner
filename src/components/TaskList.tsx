import TaskItem from './TaskItem';
import type { Task, TaskPriority } from '../utils/taskUtils';
import './TaskList.css';

interface TaskListProps {
  tasks: Task[];
  onDeleteTask: (id: string) => void;
  onToggleTask: (id: string) => void;
  priorityFilter?: TaskPriority | 'all';
}

export default function TaskList({ tasks, onDeleteTask, onToggleTask, priorityFilter = 'all' }: TaskListProps) {
  const filteredTasks = priorityFilter === 'all'
    ? tasks
    : tasks.filter(task => task.priority === priorityFilter);

  if (tasks.length === 0) {
    return (
      <div className="task-list empty">
        <p className="empty-message">No tasks yet. Add one to get started!</p>
      </div>
    );
  }

  if (filteredTasks.length === 0) {
    return (
      <div className="task-list empty">
        <p className="empty-message">No tasks with {priorityFilter} priority.</p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {filteredTasks.map((task) => (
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
