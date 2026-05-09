const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: [true, "Resume content is required"],
      minlength: [50, "Resume content must be at least 50 characters"],
    },
    score: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    skills: {
      type: [String],
      default: [],
    },
    strengths: {
      type: [String],
      default: [],
    },
    weaknesses: {
      type: [String],
      default: [],
    },
    suggestions: {
      type: [String],
      default: [],
    },
    job_roles: {
      type: [String],
      default: [],
    },
    analysisStatus: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
    analysisError: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster lookups
resumeSchema.index({ createdAt: -1 });

const Resume = mongoose.model("Resume", resumeSchema);

module.exports = Resume;
