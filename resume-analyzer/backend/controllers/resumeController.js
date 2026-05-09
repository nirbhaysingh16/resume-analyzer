const Resume = require("../models/Resume");
const { analyzeResume } = require("../services/aiService");

/**
 * POST /api/resume
 * Create a new resume, analyze it, and return the result
 */
const createResume = async (req, res, next) => {
  try {
    const { content } = req.body;

    if (!content || typeof content !== "string") {
      return res.status(400).json({
        success: false,
        message: "Resume content is required and must be a string",
      });
    }

    if (content.trim().length < 50) {
      return res.status(400).json({
        success: false,
        message: "Resume content is too short (minimum 50 characters)",
      });
    }

    // Save resume first with pending status
    const resume = await Resume.create({ content: content.trim() });

    // Run AI analysis
    let analysis;
    try {
      analysis = await analyzeResume(content.trim());

      // Update with analysis results
      const updated = await Resume.findByIdAndUpdate(
        resume._id,
        {
          ...analysis,
          analysisStatus: "completed",
        },
        { new: true }
      );

      return res.status(201).json({
        success: true,
        message: "Resume analyzed successfully",
        data: updated,
      });
    } catch (aiError) {
      // Mark as failed but keep the saved resume
      await Resume.findByIdAndUpdate(resume._id, {
        analysisStatus: "failed",
        analysisError: aiError.message,
      });

      return res.status(422).json({
        success: false,
        message: `Resume saved but analysis failed: ${aiError.message}`,
        resumeId: resume._id,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/resume
 * Get all resumes (paginated, most recent first)
 */
const getAllResumes = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const [resumes, total] = await Promise.all([
      Resume.find({}, { content: 0 }) // Exclude content for list view
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Resume.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      data: resumes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/resume/:id
 * Get a single resume with full content and analysis
 */
const getResumeById = async (req, res, next) => {
  try {
    const resume = await Resume.findById(req.params.id).lean();

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: resume,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid resume ID format",
      });
    }
    next(error);
  }
};

/**
 * PATCH /api/resume/:id
 * Update resume content and re-run AI analysis
 */
const updateResume = async (req, res, next) => {
  try {
    const { content } = req.body;

    if (!content || content.trim().length < 50) {
      return res.status(400).json({
        success: false,
        message: "Valid resume content is required (minimum 50 characters)",
      });
    }

    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    // Reset analysis status
    resume.content = content.trim();
    resume.analysisStatus = "pending";
    resume.analysisError = null;
    await resume.save();

    // Re-run AI analysis
    try {
      const analysis = await analyzeResume(content.trim());
      const updated = await Resume.findByIdAndUpdate(
        resume._id,
        { ...analysis, analysisStatus: "completed", analysisError: null },
        { new: true }
      );

      return res.status(200).json({
        success: true,
        message: "Resume updated and re-analyzed successfully",
        data: updated,
      });
    } catch (aiError) {
      await Resume.findByIdAndUpdate(resume._id, {
        analysisStatus: "failed",
        analysisError: aiError.message,
      });

      return res.status(422).json({
        success: false,
        message: `Resume updated but re-analysis failed: ${aiError.message}`,
      });
    }
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid resume ID format" });
    }
    next(error);
  }
};

/**
 * DELETE /api/resume/:id
 * Delete a resume permanently
 */
const deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findByIdAndDelete(req.params.id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Resume deleted successfully",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid resume ID format" });
    }
    next(error);
  }
};

module.exports = {
  createResume,
  getAllResumes,
  getResumeById,
  updateResume,
  deleteResume,
};
