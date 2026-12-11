// Each subject gets a colour from this list, based on its position in the subject list.
const palette = ["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ef4444", "#14b8a6"];

export function subjectColor(subjectId, subjects) {
  const index = subjects.findIndex((s) => s._id === subjectId);
  return index === -1 ? "#9ca3af" : palette[index % palette.length];
}
