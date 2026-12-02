import { useState, useEffect, useCallback, useMemo } from 'react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import { generateTaskId, nowIso, parseStoredTasks, type Task, type TaskPriority } from './utils/taskUtils';
import './App.css';

const STORAGE_KEY = 'project_management_tasks';

const loadTasks = (): Task[] => {
  try {
    return parseStoredTasks(localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // storage unavailable or full; keep working in memory
    }
  }, [tasks]);

  const addTask = useCallback((taskName: string, priority: TaskPriority = 'medium') => {
    const newTask: Task = {
      id: generateTaskId(),
      name: taskName,
      completed: false,
      createdAt: nowIso(),
      priority,
    };
    setTasks(prev => [...prev, newTask]);
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks(prev => prev.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  }, []);

  const completedCount = useMemo(() => tasks.filter(t => t.completed).length, [tasks]);

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Project Management</h1>
        <p className="subtitle">Stay organized and productive</p>
      </header>

      <main className="app-main">
        <div className="stats">
          <div className="stat-item">
            <span className="stat-label">Total Tasks:</span>
            <span className="stat-value">{tasks.length}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Completed:</span>
            <span className="stat-value completed">{completedCount}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Remaining:</span>
            <span className="stat-value">{tasks.length - completedCount}</span>
          </div>
        </div>

        <TaskForm onAddTask={addTask} />

        <div className="filter-section">
          <h3>Filter by Priority:</h3>
          <div className="filter-buttons">
            <button
              className={`filter-btn ${priorityFilter === 'all' ? 'active' : ''}`}
              onClick={() => setPriorityFilter('all')}
            >
              All Tasks
            </button>
            <button
              className={`filter-btn priority-low ${priorityFilter === 'low' ? 'active' : ''}`}
              onClick={() => setPriorityFilter('low')}
            >
              Low
            </button>
            <button
              className={`filter-btn priority-medium ${priorityFilter === 'medium' ? 'active' : ''}`}
              onClick={() => setPriorityFilter('medium')}
            >
              Medium
            </button>
            <button
              className={`filter-btn priority-high ${priorityFilter === 'high' ? 'active' : ''}`}
              onClick={() => setPriorityFilter('high')}
            >
              High
            </button>
          </div>
        </div>

        <TaskList
          tasks={tasks}
          onDeleteTask={deleteTask}
          onToggleTask={toggleTask}
          priorityFilter={priorityFilter}
        />
      </main>
    </div>
  );
}
