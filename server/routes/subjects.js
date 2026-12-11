// API for subjects: list, add, rename, delete.
const express = require("express");
const Subject = require("../models/Subject");
const Task = require("../models/Task");

const router = express.Router();

// GET /api/subjects -> all subjects
router.get("/", async (req, res, next) => {
  try {
    const subjects = await Subject.find().sort({ name: 1 });
    res.json(subjects);
  } catch (err) {
    next(err);
  }
});

// POST /api/subjects -> add a subject
router.post("/", async (req, res, next) => {
  try {
    if (await nameTaken(req.body.name)) {
      return res.status(400).json({ message: `A subject named "${req.body.name.trim()}" already exists` });
    }
    const subject = await Subject.create({ name: req.body.name });
    res.status(201).json(subject);
  } catch (err) {
    next(err);
  }
});

// PUT /api/subjects/:id -> rename a subject
router.put("/:id", async (req, res, next) => {
  try {
    // the subject itself is skipped, so "physics" can still be renamed to "Physics"
    if (await nameTaken(req.body.name, req.params.id)) {
      return res.status(400).json({ message: `A subject named "${req.body.name.trim()}" already exists` });
    }
    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      { name: req.body.name },
      { new: true, runValidators: true }
    );
    if (!subject) return res.status(404).json({ message: "Subject not found" });
    res.json(subject);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/subjects/:id -> delete a subject and its tasks
router.delete("/:id", async (req, res, next) => {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.id);
    if (!subject) return res.status(404).json({ message: "Subject not found" });
    await Task.deleteMany({ subject: req.params.id });
    res.json({ message: "Subject and its tasks deleted" });
  } catch (err) {
    next(err);
  }
});

// Is this name already used by another subject? Upper/lower case is ignored.
// The "collation" with strength 2 tells MongoDB to compare "physics" and "Physics" as equal.
async function nameTaken(name, exceptId) {
  // an empty or missing name is not "taken"; the Subject model rejects it with its own message
  if (typeof name !== "string" || !name.trim()) return false;

  const filter = { name: name.trim() };
  if (exceptId) filter._id = { $ne: exceptId }; // when renaming, ignore the subject itself
  const found = await Subject.exists(filter).collation({ locale: "en", strength: 2 });
  return Boolean(found);
}

module.exports = router;
