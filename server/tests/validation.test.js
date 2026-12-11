// Checks the data rules (validation) of the models. No database needed.
// Run with: npm test
const { test } = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");
const Subject = require("../models/Subject");
const Task = require("../models/Task");

test("subject without a name is rejected", () => {
  const err = new Subject({}).validateSync();
  assert.ok(err.errors.name);
});

test("subject with a name is valid", () => {
  const err = new Subject({ name: "Physics" }).validateSync();
  assert.strictEqual(err, undefined);
});

test("task without title, subject and deadline is rejected", () => {
  const err = new Task({}).validateSync();
  assert.ok(err.errors.title);
  assert.ok(err.errors.subject);
  assert.ok(err.errors.deadline);
});

test("task with a wrong priority is rejected", () => {
  const err = new Task({
    title: "Revise optics",
    subject: new mongoose.Types.ObjectId(),
    deadline: new Date(),
    priority: "Urgent",
  }).validateSync();
  assert.ok(err.errors.priority);
});

test("a correct task is valid and defaults to Medium, not done", () => {
  const task = new Task({
    title: "Revise optics",
    subject: new mongoose.Types.ObjectId(),
    deadline: new Date(),
  });
  assert.strictEqual(task.validateSync(), undefined);
  assert.strictEqual(task.priority, "Medium");
  assert.strictEqual(task.done, false);
});
