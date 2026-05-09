const express = require("express");
const router = express.Router();
const {
  createResume,
  getAllResumes,
  getResumeById,
  updateResume,
  deleteResume,
} = require("../controllers/resumeController");

// GET /api/resume      — list all resumes (paginated)
// POST /api/resume     — create + analyze resume
router.route("/").get(getAllResumes).post(createResume);

// GET /api/resume/:id  — get single resume
// PATCH /api/resume/:id — update + re-analyze
// DELETE /api/resume/:id — delete
router.route("/:id").get(getResumeById).patch(updateResume).delete(deleteResume);

module.exports = router;
