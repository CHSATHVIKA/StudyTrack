// API for tasks: list (with filters), add, update, delete.
const express = require("express");
const Task = require("../models/Task");
const Subject = require("../models/Subject");

const router = express.Router();

// GET /api/tasks?subject=<id>&status=done|pending -> tasks, nearest deadline first
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.subject) filter.subject = req.query.subject;
    if (req.query.status === "done") filter.done = true;
    if (req.query.status === "pending") filter.done = false;

    const tasks = await Task.find(filter).populate("subject", "name").sort({ deadline: 1 });
    res.json(tasks);
  } catch (err) {
    next(err);
  }
});

// POST /api/tasks -> add a task
router.post("/", async (req, res, next) => {
  try {
    const { title, subject, deadline, priority } = req.body;

    const problem = await checkSubjectAndDeadline(subject, deadline);
    if (problem) return res.status(400).json({ message: problem });

    const task = await Task.create({ title, subject, deadline, priority });
    res.status(201).json(await task.populate("subject", "name"));
  } catch (err) {
    next(err);
  }
});

// PUT /api/tasks/:id -> edit a task or mark it done
router.put("/:id", async (req, res, next) => {
  try {
    const { title, subject, deadline, priority, done } = req.body;

    const existing = await Task.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Task not found" });

    // only check the deadline if it changed, so an overdue task can still be edited or renamed
    const deadlineChanged = deadline && toDateString(deadline) !== toDateString(existing.deadline);
    const problem = await checkSubjectAndDeadline(subject, deadlineChanged ? deadline : undefined);
    if (problem) return res.status(400).json({ message: problem });

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { title, subject, deadline, priority, done },
      { new: true, runValidators: true } // fields not sent (undefined) are left unchanged
    ).populate("subject", "name");
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/tasks/:id -> delete a task
router.delete("/:id", async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (err) {
    next(err);
  }
});

// Checks shared by "add" and "edit". Returns an error message, or null if everything is fine.
async function checkSubjectAndDeadline(subject, deadline) {
  // the subject must exist
  if (subject && !(await Subject.exists({ _id: subject }))) {
    return "Subject does not exist";
  }
  // the deadline must be a real date, and not in the past
  if (deadline) {
    const day = toDateString(deadline);
    if (!day) return "Deadline is not a valid date";
    if (day < todayString()) return "Deadline cannot be in the past";
  }
  return null;
}

// Deadlines are plain calendar dates like "2026-12-14".
// MongoDB stores "2026-12-14" as 2026-12-14T00:00:00Z, so the first 10 characters
// of the ISO string are always the date the user picked. Returns "" if it is not a date.
function toDateString(value) {
  const date = new Date(value);
  return isNaN(date) ? "" : date.toISOString().slice(0, 10);
}

// Today's date as "YYYY-MM-DD" ("en-CA" happens to use that format).
// Two "YYYY-MM-DD" strings can be compared with < like numbers.
function todayString() {
  return new Date().toLocaleDateString("en-CA");
}

module.exports = router;
