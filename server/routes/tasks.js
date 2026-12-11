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

    // the subject must exist
    if (subject && !(await Subject.exists({ _id: subject }))) {
      return res.status(400).json({ message: "Subject does not exist" });
    }
    // a new task cannot have a deadline in the past
    if (deadline && new Date(deadline) < startOfToday()) {
      return res.status(400).json({ message: "Deadline cannot be in the past" });
    }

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

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

module.exports = router;
