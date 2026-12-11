// Main page: loads subjects and tasks, and passes them to the parts of the page.
import { useEffect, useState } from "react";
import * as api from "./api";
import Dashboard from "./components/Dashboard";
import SubjectPanel from "./components/SubjectPanel";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";

export default function App() {
  const [subjects, setSubjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null); // task shown in the form for editing
  const [error, setError] = useState("");

  // load everything from the server
  async function loadData() {
    try {
      setSubjects(await api.getSubjects());
      const freshTasks = await api.getTasks();
      setTasks(freshTasks);
      // if the task being edited no longer exists (deleted directly, or with its subject),
      // close the edit form so it goes back to "Add task"
      setEditingTask((current) =>
        current && freshTasks.some((t) => t._id === current._id) ? current : null
      );
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // run a server action, show any error, then reload the data
  async function run(action) {
    setError("");
    try {
      await action();
      await loadData();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  return (
    <>
      <nav className="navbar">
        <div className="container nav-inner">
          <a href="#" className="brand">📚 StudyTrack</a>
          <div className="nav-links">
            <a href="#dashboard">Dashboard</a>
            <a href="#subjects">Subjects</a>
            <a href="#tasks">Tasks</a>
          </div>
        </div>
      </nav>

      <header className="hero">
        <div className="container">
          <h1>Your study plan, in one place</h1>
          <p>Plan your subjects, track your tasks, never miss a deadline.</p>
        </div>
      </header>

      <main className="container">
        {error && <div className="error">{error}</div>}

        <Dashboard subjects={subjects} tasks={tasks} />

        <div className="columns">
          <SubjectPanel
            subjects={subjects}
            onAdd={(name) => run(() => api.addSubject(name))}
            onDelete={(id) => run(() => api.deleteSubject(id))}
          />
          <TaskForm
            subjects={subjects}
            editingTask={editingTask}
            onSave={(task) =>
              run(() => (editingTask ? api.updateTask(editingTask._id, task) : api.addTask(task)))
            }
            onDone={() => setEditingTask(null)}
          />
        </div>

        <TaskList
          tasks={tasks}
          subjects={subjects}
          onToggle={(task) => run(() => api.updateTask(task._id, { done: !task.done }))}
          onEdit={(task) => setEditingTask(task)}
          onDelete={(id) => run(() => api.deleteTask(id))}
        />
      </main>

      <footer>Built with React, Express &amp; MongoDB</footer>
    </>
  );
}
