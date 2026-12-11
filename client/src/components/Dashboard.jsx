// Summary at the top: totals, overdue count and progress per subject.
import { isOverdue } from "./TaskList";

export default function Dashboard({ subjects, tasks }) {
  const doneCount = tasks.filter((t) => t.done).length;
  const overdueCount = tasks.filter(isOverdue).length;

  return (
    <section className="card">
      <h2>Dashboard</h2>
      <div className="stats">
        <div className="stat"><b>{tasks.length}</b> tasks</div>
        <div className="stat"><b>{doneCount}</b> done</div>
        <div className="stat overdue-text"><b>{overdueCount}</b> overdue</div>
      </div>

      {subjects.map((subject) => {
        const subjectTasks = tasks.filter((t) => t.subject?._id === subject._id);
        const done = subjectTasks.filter((t) => t.done).length;
        const percent = subjectTasks.length ? Math.round((done / subjectTasks.length) * 100) : 0;
        return (
          <div key={subject._id} className="progress-row">
            <span>{subject.name}</span>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${percent}%` }} />
            </div>
            <span>{percent}%</span>
          </div>
        );
      })}
    </section>
  );
}
