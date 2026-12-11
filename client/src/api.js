// All calls to the backend live here. Each function returns the JSON data,
// or throws an Error with the server's message so the UI can show it.

async function request(url, method = "GET", body) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({ message: "Cannot reach the server. Is the backend running?" }));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

export const getSubjects = () => request("/api/subjects");
export const addSubject = (name) => request("/api/subjects", "POST", { name });
export const deleteSubject = (id) => request(`/api/subjects/${id}`, "DELETE");

export const getTasks = () => request("/api/tasks");
export const addTask = (task) => request("/api/tasks", "POST", task);
export const updateTask = (id, changes) => request(`/api/tasks/${id}`, "PUT", changes);
export const deleteTask = (id) => request(`/api/tasks/${id}`, "DELETE");
