import { useState } from "react";
import ResumeForm from "../components/ResumeForm";
import ResumeResult from "../components/ResumeResult";
import ResumeHistory from "../components/ResumeHistory";
import { resumeAPI } from "../services/api";

export default function Home() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const handleResult = (data) => {
    setResult(data);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleError = (msg) => {
    setError(msg);
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  const handleHistorySelect = async (id) => {
    setLoadingHistory(true);
    setError(null);
    try {
      const res = await resumeAPI.getById(id);
      setResult(res.data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink-50" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, rgba(130,110,92,0.04) 0%, transparent 60%), radial-gradient(circle at 80% 20%, rgba(251,191,36,0.04) 0%, transparent 50%)" }}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-ink-100">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-ink-950 flex items-center justify-center">
              <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
              </svg>
            </div>
            <div>
              <h1 className="font-display text-lg text-ink-900 leading-none">ResuméLens</h1>
              <p className="text-xs text-ink-400 font-body">AI-powered resume analysis</p>
            </div>
          </div>
          <ResumeHistory onSelect={handleHistorySelect} currentId={result?._id} />
        </div>
      </header>

      {/* Main */}
      <main className="max-w-3xl mx-auto px-6 py-10">
        {/* Hero (only when no result) */}
        {!result && (
          <div className="mb-10 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-100 border border-amber-200 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse-slow" />
              <span className="text-xs font-body font-medium text-amber-700">Powered by AI</span>
            </div>
            <h2 className="font-display text-4xl text-ink-900 leading-tight mb-3">
              Get instant, expert<br />
              <em className="text-amber-600">feedback</em> on your resume.
            </h2>
            <p className="font-body text-ink-500 text-base leading-relaxed max-w-xl">
              Paste your resume below and our AI will score it, identify key skills, flag weaknesses, and suggest actionable improvements in seconds.
            </p>

            {/* Feature pills */}
            <div className="flex flex-wrap gap-2 mt-5">
              {["Resume Score", "Skill Extraction", "Strengths & Gaps", "Job Role Matching", "Actionable Tips"].map((f) => (
                <span key={f} className="px-3 py-1 rounded-full border border-ink-200 bg-white text-xs font-body text-ink-600">
                  {f}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 animate-fade-in flex items-start gap-3">
            <svg className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <div className="flex-1">
              <p className="text-sm font-body text-rose-700">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="text-rose-400 hover:text-rose-600">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Loading history */}
        {loadingHistory && (
          <div className="mb-6 p-4 rounded-2xl bg-ink-50 border border-ink-200 flex items-center gap-3 animate-fade-in">
            <div className="w-4 h-4 border-2 border-ink-300 border-t-ink-700 rounded-full animate-spin flex-shrink-0" />
            <p className="text-sm font-body text-ink-600">Loading resume…</p>
          </div>
        )}

        {/* Card */}
        <div className="bg-white rounded-3xl border border-ink-200 shadow-sm overflow-hidden">
          <div className="p-6 sm:p-8">
            {result ? (
              <ResumeResult data={result} onReset={handleReset} />
            ) : (
              <ResumeForm onResult={handleResult} onError={handleError} />
            )}
          </div>
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-ink-300 font-body mt-8">
          Resume data is stored securely. Analyses are powered by OpenAI / xAI Grok.
        </p>
      </main>
    </div>
  );
}
