import { useState } from "react";
import { resumeAPI } from "../services/api";

const PLACEHOLDER = `Paste your resume here...

Example:
John Doe | john@email.com | linkedin.com/in/johndoe | San Francisco, CA

SUMMARY
Results-driven Full Stack Developer with 5+ years of experience building scalable web applications...

EXPERIENCE
Senior Software Engineer — Acme Corp (2021–Present)
• Led development of microservices architecture serving 2M+ users
• Reduced API latency by 40% through Redis caching implementation

EDUCATION
B.S. Computer Science — Stanford University (2019)

SKILLS
React, Node.js, Python, AWS, PostgreSQL, Docker, Kubernetes`;

export default function ResumeForm({ onResult, onError }) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [charCount, setCharCount] = useState(0);

  const handleChange = (e) => {
    setContent(e.target.value);
    setCharCount(e.target.value.length);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (content.trim().length < 50) {
      onError("Please enter at least 50 characters of resume content.");
      return;
    }

    setLoading(true);
    onError(null);

    try {
      const response = await resumeAPI.analyze(content.trim());
      onResult(response.data);
    } catch (err) {
      onError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setContent("");
    setCharCount(0);
  };

  return (
    <div className="animate-fade-in">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Textarea */}
        <div className="relative">
          <textarea
            value={content}
            onChange={handleChange}
            placeholder={PLACEHOLDER}
            disabled={loading}
            rows={16}
            className="
              w-full px-5 py-4 rounded-2xl resize-none
              bg-ink-50 border border-ink-200
              font-body text-sm text-ink-800 leading-relaxed
              placeholder:text-ink-300 placeholder:font-body placeholder:text-xs
              focus:outline-none focus:ring-2 focus:ring-amber-400/60 focus:border-amber-400
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-200
              scrollbar-thin
            "
            style={{ minHeight: "320px" }}
          />
          {/* Character count */}
          <div className="absolute bottom-3 right-4 flex items-center gap-3">
            {content.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="text-xs text-ink-400 hover:text-ink-600 transition-colors"
              >
                Clear
              </button>
            )}
            <span
              className={`font-mono text-xs ${
                charCount < 50 ? "text-rose-400" : "text-ink-400"
              }`}
            >
              {charCount.toLocaleString()} chars
            </span>
          </div>
        </div>

        {/* Tip */}
        {charCount > 0 && charCount < 50 && (
          <p className="text-xs text-rose-500 font-body animate-fade-in">
            ↑ Add at least {50 - charCount} more characters
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || content.trim().length < 50}
          className="
            w-full py-4 px-8 rounded-2xl
            bg-ink-900 text-ink-50
            font-body font-semibold text-sm tracking-wide
            hover:bg-ink-700
            disabled:bg-ink-300 disabled:cursor-not-allowed
            transition-all duration-200 ease-out
            relative overflow-hidden
            group
          "
        >
          {loading ? (
            <span className="flex items-center justify-center gap-3">
              <Spinner />
              <span>Analyzing your resume…</span>
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <svg
                className="w-4 h-4 group-hover:scale-110 transition-transform"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
                />
              </svg>
              Analyze Resume
            </span>
          )}
        </button>
      </form>

      {/* Loading state overlay hint */}
      {loading && (
        <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-200 animate-fade-in">
          <p className="text-sm text-amber-800 font-body text-center">
            🤖 AI is reading your resume… this usually takes 10–30 seconds.
          </p>
        </div>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <svg
      className="animate-spin h-4 w-4"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}
