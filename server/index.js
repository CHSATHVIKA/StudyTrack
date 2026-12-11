// Entry point: connects to MongoDB and starts the Express server.
require("dotenv").config();
const path = require("path");
const express = require("express");
const mongoose = require("mongoose");

const subjectRoutes = require("./routes/subjects");
const taskRoutes = require("./routes/tasks");

const app = express();
app.use(express.json()); // read JSON request bodies

// API routes
app.use("/api/subjects", subjectRoutes);
app.use("/api/tasks", taskRoutes);

// In production, also serve the built React app from the same server
const clientBuild = path.join(__dirname, "..", "client", "dist");
app.use(express.static(clientBuild));
app.get(/^\/(?!api).*/, (req, res) => res.sendFile(path.join(clientBuild, "index.html")));

// Unknown API route
app.use("/api", (req, res) => res.status(404).json({ message: "Route not found" }));

// One place that turns every error into a clear JSON message
app.use((err, req, res, next) => {
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors).map((e) => e.message).join(", ");
    return res.status(400).json({ message });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid id" });
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server" });
});

const PORT = process.env.PORT || 5000;

// Connect to MongoDB (retry up to 5 times, the network can fail once in a while), then start the server
async function start() {
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log("Connected to MongoDB");
      app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
      return;
    } catch (err) {
      console.error(`MongoDB connection attempt ${attempt} failed: ${err.message}`);
      await new Promise((resolve) => setTimeout(resolve, 3000)); // wait 3 seconds
    }
  }
  console.error("Could not connect to MongoDB after 5 attempts");
  process.exit(1);
}

start();
