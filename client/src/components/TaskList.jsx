// List of tasks with filters. Overdue tasks are shown in red.
import { useState } from "react";
import { subjectColor } from "../colors";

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

// a task is due today if it is not done and its deadline is today
function isDueToday(task) {
  return !task.done && task.deadline.slice(0, 10) === todayString();
}

// used to sort by priority: smaller number comes first
const priorityOrder = { High: 0, Medium: 1, Low: 2 };

export default function TaskList({ tasks, subjects, onToggle, onEdit, onDelete }) {
  const [subjectFilter, setSubjectFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("deadline");

  // search ignores upper/lower case: "optics" finds "Revise Optics"
  const searchText = search.trim().toLowerCase();

  const shown = tasks.filter(
    (t) =>
      (!subjectFilter || t.subject?._id === subjectFilter) &&
      (!statusFilter || (statusFilter === "done" ? t.done : !t.done)) &&
      (!priorityFilter || t.priority === priorityFilter) &&
      (!searchText || t.title.toLowerCase().includes(searchText))
  );

  // sort a copy, so the original tasks array is not changed.
  // Dates come from the server as ISO text ("2026-12-14T..."), which sorts correctly as text.
  const sorted = [...shown].sort((a, b) => {
    if (sortBy === "newest") {
      return b.createdAt.localeCompare(a.createdAt); // most recently added first
    }
    if (sortBy === "priority" && a.priority !== b.priority) {
      return priorityOrder[a.priority] - priorityOrder[b.priority]; // High first
    }
    return a.deadline.localeCompare(b.deadline); // earliest deadline first (also breaks priority ties)
  });

  return (
    <section className="card" id="tasks">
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
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="deadline">Sort: deadline</option>
          <option value="priority">Sort: priority</option>
          <option value="newest">Sort: newest</option>
        </select>
      </div>

      {shown.length === 0 && (
        <div className="empty">
          <span>{tasks.length === 0 ? "📝" : "🔍"}</span>
          <p>{tasks.length === 0 ? "No tasks yet. Add one using the form above." : "No tasks match your search or filters."}</p>
        </div>
      )}

      <ul className="task-list">
        {sorted.map((task) => (
          <li key={task._id} className={isOverdue(task) ? "overdue" : task.done ? "done" : ""}>
            <button
              className={`check ${task.done ? "checked" : ""}`}
              onClick={() => onToggle(task)}
              title={task.done ? "Mark as not done" : "Mark as done"}
            >
              ✓
            </button>
            <div className="task-info">
              <span className="task-title">{task.title}</span>
              <span className="task-meta">
                <span className="tag" style={{ background: subjectColor(task.subject?._id, subjects) }}>
                  {task.subject?.name || "No subject"}
                </span>
                due {new Date(task.deadline).toLocaleDateString(undefined, { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" })}
                {task.done && <span className="label completed">Completed</span>}
                {isDueToday(task) && <span className="label today">Due today</span>}
                {isOverdue(task) && <span className="label late">Overdue</span>}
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
