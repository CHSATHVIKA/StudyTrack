// One form for both adding a new task and editing an existing one.
import { useEffect, useState } from "react";

const emptyForm = { title: "", subject: "", deadline: "", priority: "Medium" };

export default function TaskForm({ subjects, editingTask, onSave, onDone }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false); // true while the request is on its way

  // when "Edit" is clicked on a task, fill the form with its values
  useEffect(() => {
    if (editingTask) {
      setForm({
        title: editingTask.title,
        subject: editingTask.subject?._id || "",
        deadline: editingTask.deadline.slice(0, 10), // "2026-12-14"
        priority: editingTask.priority,
      });
    } else {
      setForm(emptyForm);
    }
  }, [editingTask]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return; // ignore a second click while saving
    setSaving(true);
    const ok = await onSave(form);
    setSaving(false);
    if (ok) {
      setForm(emptyForm);
      onDone();
    }
  }

  return (
    <section className="card">
      <h2>{editingTask ? "Edit task" : "Add task"}</h2>
      <form onSubmit={handleSubmit} className="task-form">
        <input name="title" value={form.title} onChange={handleChange} placeholder="Task, e.g. Revise optics" required maxLength={100} />

        <select name="subject" value={form.subject} onChange={handleChange} required>
          <option value="">Choose subject</option>
          {subjects.map((s) => (
            <option key={s._id} value={s._id}>{s.name}</option>
          ))}
        </select>

        <input type="date" name="deadline" value={form.deadline} onChange={handleChange} required />

        <select name="priority" value={form.priority} onChange={handleChange}>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>

        <div className="row">
          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : editingTask ? "Save changes" : "Add task"}
          </button>
          {editingTask && (
            <button type="button" className="secondary" onClick={onDone}>Cancel</button>
          )}
        </div>
      </form>
    </section>
  );
}
