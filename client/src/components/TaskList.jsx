// List of tasks with filters. Overdue tasks are shown in red.
import { useState } from "react";

// Deadlines are plain dates. The server sends "2026-12-14" back as "2026-12-14T00:00:00.000Z",
// so the first 10 characters are always the date the user picked, in any timezone.

// today's date in the user's own timezone, as "YYYY-MM-DD" ("en-CA" uses that format)
function todayString() {
  return new Date().toLocaleDateString("en-CA");
}

// a task is overdue if it is not done and its deadline day has passed
export function isOverdue(task) {
  return !task.done && task.deadline.slice(0, 10) < todayString();
}

export default function TaskList({ tasks, subjects, onToggle, onEdit, onDelete }) {
  const [subjectFilter, setSubjectFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [search, setSearch] = useState("");

  // search ignores upper/lower case: "optics" finds "Revise Optics"
  const searchText = search.trim().toLowerCase();

  const shown = tasks.filter(
    (t) =>
      (!subjectFilter || t.subject?._id === subjectFilter) &&
      (!statusFilter || (statusFilter === "done" ? t.done : !t.done)) &&
      (!priorityFilter || t.priority === priorityFilter) &&
      (!searchText || t.title.toLowerCase().includes(searchText))
  );

  return (
    <section className="card">
      <h2>Tasks</h2>

      <div className="row filters">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tasks by title"
        />
        <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
          <option value="">All subjects</option>
          {subjects.map((s) => (
            <option key={s._id} value={s._id}>{s.name}</option>
          ))}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All status</option>
          <option value="pending">Pending</option>
          <option value="done">Done</option>
        </select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="">All priority</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
      </div>

      {shown.length === 0 && <p className="muted">No tasks to show.</p>}

      <ul className="task-list">
        {shown.map((task) => (
          <li key={task._id} className={isOverdue(task) ? "overdue" : task.done ? "done" : ""}>
            <input type="checkbox" checked={task.done} onChange={() => onToggle(task)} />
            <div className="task-info">
              <span className="task-title">{task.title}</span>
              <span className="muted">
                {task.subject?.name} · due {new Date(task.deadline).toLocaleDateString(undefined, { timeZone: "UTC" })}
                {isOverdue(task) && " · OVERDUE"}
              </span>
            </div>
            <span className={`badge ${task.priority.toLowerCase()}`}>{task.priority}</span>
            <button className="link" onClick={() => onEdit(task)}>edit</button>
            <button className="link danger" onClick={() => onDelete(task._id)}>delete</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
