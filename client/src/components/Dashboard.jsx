// Summary at the top: stat cards, overall progress and progress per subject.
import { isOverdue } from "./TaskList";
import { subjectColor } from "../colors";

export default function Dashboard({ subjects, tasks }) {
  const doneCount = tasks.filter((t) => t.done).length;
  const overdueCount = tasks.filter(isOverdue).length;
  const pendingCount = tasks.length - doneCount;
  const overall = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  const stats = [
    { label: "Total", value: tasks.length, icon: "📋", className: "total" },
    { label: "Done", value: doneCount, icon: "✅", className: "done" },
    { label: "Pending", value: pendingCount, icon: "⏳", className: "pending" },
    { label: "Overdue", value: overdueCount, icon: "⚠️", className: "overdue" },
  ];

  return (
    <section className="card" id="dashboard">
      <h2>Dashboard</h2>

      <div className="stats">
        {stats.map((s) => (
          <div key={s.label} className={`stat ${s.className}`}>
            <span className="stat-icon">{s.icon}</span>
            <span className="stat-value">{s.value}</span>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}
      </div>

      <div className="overall">
        <div className="overall-text">
          <span>Overall progress</span>
          <b>{overall}%</b>
        </div>
        <div className="progress-bar big">
          <div className="progress-fill" style={{ width: `${overall}%` }} />
        </div>
      </div>

      {subjects.map((subject) => {
        const subjectTasks = tasks.filter((t) => t.subject?._id === subject._id);
        const done = subjectTasks.filter((t) => t.done).length;
        const percent = subjectTasks.length ? Math.round((done / subjectTasks.length) * 100) : 0;
        const color = subjectColor(subject._id, subjects);
        return (
          <div key={subject._id} className="progress-row">
            <span className="subject-name">
              <span className="dot" style={{ background: color }} />
              {subject.name}
            </span>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${percent}%`, background: color }} />
            </div>
            <span className="muted">{done}/{subjectTasks.length}</span>
          </div>
        );
      })}
    </section>
  );
}
