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
    const subject = await Subject.create({ name: req.body.name });
    res.status(201).json(subject);
  } catch (err) {
    next(err);
  }
});

// PUT /api/subjects/:id -> rename a subject
router.put("/:id", async (req, res, next) => {
  try {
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

module.exports = router;
