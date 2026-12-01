import { useState, useEffect, useCallback, useMemo } from 'react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import { generateTaskId, nowIso, parseStoredTasks, type Task } from './utils/taskUtils';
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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // storage unavailable or full; keep working in memory
    }
  }, [tasks]);

  const addTask = useCallback((taskName: string) => {
    const newTask: Task = {
      id: generateTaskId(),
      name: taskName,
      completed: false,
      createdAt: nowIso(),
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
        <TaskList
          tasks={tasks}
          onDeleteTask={deleteTask}
          onToggleTask={toggleTask}
        />
      </main>
    </div>
  );
}
