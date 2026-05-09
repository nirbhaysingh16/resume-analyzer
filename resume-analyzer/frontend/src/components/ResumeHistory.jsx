import { useState, useEffect } from "react";
import { resumeAPI } from "../services/api";

export default function ResumeHistory({ onSelect, currentId }) {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await resumeAPI.getAll(1, 20);
      setResumes(res.data || []);
    } catch (e) {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) fetchHistory();
  }, [open]);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm("Delete this resume?")) return;
    try {
      await resumeAPI.delete(id);
      setResumes((prev) => prev.filter((r) => r._id !== id));
    } catch (e) {/* silent */}
  };

  const scoreColor = (score) => {
    if (!score && score !== 0) return "text-ink-400";
    if (score >= 75) return "text-sage-500";
    if (score >= 50) return "text-amber-500";
    return "text-rose-500";
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-ink-200 text-sm font-body text-ink-600 hover:bg-ink-50 hover:border-ink-400 transition-all"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        History
        <span className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-80 bg-white border border-ink-200 rounded-2xl shadow-xl z-50 overflow-hidden animate-slide-up">
          <div className="px-4 py-3 border-b border-ink-100 flex items-center justify-between">
            <span className="font-body font-semibold text-sm text-ink-700">Recent Resumes</span>
            <button onClick={() => setOpen(false)} className="text-ink-400 hover:text-ink-600">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="max-h-72 overflow-y-auto">
            {loading && (
              <div className="flex items-center justify-center py-8">
                <div className="w-5 h-5 border-2 border-ink-300 border-t-ink-700 rounded-full animate-spin" />
              </div>
            )}
            {!loading && resumes.length === 0 && (
              <div className="py-8 text-center">
                <p className="text-sm text-ink-400 font-body">No resumes yet</p>
              </div>
            )}
            {!loading && resumes.map((resume) => (
              <div
                key={resume._id}
                onClick={() => { onSelect(resume._id); setOpen(false); }}
                className={`flex items-center justify-between px-4 py-3 hover:bg-ink-50 cursor-pointer transition-colors border-b border-ink-50 last:border-0 ${
                  currentId === resume._id ? "bg-amber-50" : ""
                }`}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono text-ink-500 truncate">{resume._id}</p>
                  <p className="text-xs text-ink-400 font-body mt-0.5">
                    {new Date(resume.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-3">
                  {resume.score !== null && resume.score !== undefined && (
                    <span className={`font-mono text-sm font-bold ${scoreColor(resume.score)}`}>
                      {resume.score}
                    </span>
                  )}
                  <button
                    onClick={(e) => handleDelete(e, resume._id)}
                    className="text-ink-300 hover:text-rose-500 transition-colors p-1"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
