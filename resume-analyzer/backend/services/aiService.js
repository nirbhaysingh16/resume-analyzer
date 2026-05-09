const axios = require("axios");

const AI_PROVIDERS = {
  openai: {
    baseURL: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
    authHeader: (key) => ({ Authorization: `Bearer ${key}` }),
  },

  grok: {
    baseURL: "https://api.x.ai/v1",
    model: "grok-3-mini",
    authHeader: (key) => ({ Authorization: `Bearer ${key}` }),
  },

  openrouter: {
    baseURL: "https://openrouter.ai/api/v1",
    model: "openai/gpt-4o-mini",
    authHeader: (key) => ({
      Authorization: `Bearer ${key}`,
    }),
  },
};

const SYSTEM_PROMPT = `You are an expert resume analyst and career coach with 15+ years of experience in talent acquisition and HR consulting across multiple industries. Your task is to thoroughly analyze resumes and provide structured, actionable feedback.

IMPORTANT: You must respond ONLY with valid JSON — no markdown, no code blocks, no extra text. Return exactly this structure:
{
  "score": <integer 0-100>,
  "skills": [<array of skill strings>],
  "strengths": [<array of strength strings>],
  "weaknesses": [<array of weakness strings>],
  "suggestions": [<array of specific actionable suggestion strings>],
  "job_roles": [<array of suitable job role strings>]
}

Scoring rubric:
- 90-100: Exceptional — ATS-optimized, quantified achievements, strong action verbs, excellent formatting
- 75-89: Strong — Good structure, most best practices followed, minor improvements needed
- 60-74: Average — Decent content but missing key elements, formatting issues
- 40-59: Below average — Significant gaps, lacks specifics, poor structure
- 0-39: Poor — Major revisions needed, missing critical sections

Be specific, honest, and constructive. Extract 5-15 skills. Provide 2-5 items each for strengths, weaknesses, and suggestions. Suggest 3-6 realistic job roles.`;

/**
 * Analyzes a resume using the configured AI provider
 * @param {string} resumeContent - The raw text content of the resume
 * @returns {Promise<Object>} - Structured AI analysis result
 */
const analyzeResume = async (resumeContent) => {
  const provider = process.env.AI_PROVIDER || "openai";
  const apiKey = process.env.AI_API_KEY;

  if (!apiKey) {
    throw new Error("AI_API_KEY environment variable is not set");
  }

  const config = AI_PROVIDERS[provider];
  if (!config) {
    throw new Error(
      `Unsupported AI provider: ${provider}. Use 'openai' or 'grok'`,
    );
  }

  const requestBody = {
    model: config.model,
    messages: [
      {
        role: "system",
        content: SYSTEM_PROMPT,
      },
      {
        role: "user",
        content: `Please analyze this resume and return structured JSON feedback:\n\n${resumeContent}`,
      },
    ],
    temperature: 0.3, // Lower temperature for more consistent structured output
    max_tokens: 1500,
  };

  try {
    const response = await axios.post(
      `${config.baseURL}/chat/completions`,
      requestBody,
      {
        headers: {
          "Content-Type": "application/json",
          ...config.authHeader(apiKey),
        },
        timeout: 60000, // 60 second timeout
      },
    );

    const rawContent = response.data.choices[0]?.message?.content;
    if (!rawContent) {
      throw new Error("AI returned empty response");
    }

    // Clean and parse JSON — strip any accidental markdown fences
    const cleaned = rawContent
      .replace(/```json\s*/gi, "")
      .replace(/```\s*/gi, "")
      .trim();

    const parsed = JSON.parse(cleaned);

    // Validate and sanitize the response shape
    return sanitizeAnalysis(parsed);
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const msg = error.response.data?.error?.message || "Unknown API error";
      if (status === 401) throw new Error("Invalid AI API key");
      if (status === 429)
        throw new Error("AI API rate limit exceeded. Please try again later.");
      if (status === 503) throw new Error("AI service temporarily unavailable");
      throw new Error(`AI API error (${status}): ${msg}`);
    }
    if (error.name === "SyntaxError") {
      throw new Error("AI returned malformed JSON. Please try again.");
    }
    throw error;
  }
};

/**
 * Ensures the AI response conforms to expected schema
 */
const sanitizeAnalysis = (data) => {
  const ensureArray = (val) =>
    Array.isArray(val) ? val.filter((s) => typeof s === "string") : [];

  const score =
    typeof data.score === "number"
      ? Math.min(100, Math.max(0, Math.round(data.score)))
      : 50;

  return {
    score,
    skills: ensureArray(data.skills),
    strengths: ensureArray(data.strengths),
    weaknesses: ensureArray(data.weaknesses),
    suggestions: ensureArray(data.suggestions),
    job_roles: ensureArray(data.job_roles),
  };
};

module.exports = { analyzeResume };
