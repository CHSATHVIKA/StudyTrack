// A subject the student is studying, e.g. "Physics" or "DSA".
const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Subject name is required"],
      trim: true,
      maxlength: [50, "Subject name must be 50 characters or less"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Subject", subjectSchema);
