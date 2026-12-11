// Add a subject, see the list, delete a subject.
import { useState } from "react";

export default function SubjectPanel({ subjects, onAdd, onDelete }) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false); // true while the request is on its way

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return; // simple check before calling the server
    if (saving) return; // ignore a second click while saving
    setSaving(true);
    const ok = await onAdd(name.trim());
    setSaving(false);
    if (ok) setName("");
  }

  return (
    <section className="card">
      <h2>Subjects</h2>
      <form onSubmit={handleSubmit} className="row">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Physics"
          maxLength={50}
        />
        <button type="submit" disabled={saving}>{saving ? "Adding..." : "Add"}</button>
      </form>

      {subjects.length === 0 && <p className="muted">No subjects yet. Add your first one.</p>}
      <ul className="subject-list">
        {subjects.map((s) => (
          <li key={s._id}>
            {s.name}
            <button
              className="link danger"
              onClick={() => {
                if (confirm(`Delete "${s.name}" and all its tasks?`)) onDelete(s._id);
              }}
            >
              delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
