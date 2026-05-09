import { useState } from "react";

const scoreConfig = (score) => {
  if (score >= 90) return { label: "Exceptional", color: "text-sage-600", bg: "bg-sage-400", ring: "ring-sage-400" };
  if (score >= 75) return { label: "Strong", color: "text-sage-500", bg: "bg-sage-400", ring: "ring-sage-400" };
  if (score >= 60) return { label: "Average", color: "text-amber-600", bg: "bg-amber-400", ring: "ring-amber-400" };
  if (score >= 40) return { label: "Below Average", color: "text-amber-500", bg: "bg-amber-400", ring: "ring-amber-400" };
  return { label: "Needs Work", color: "text-rose-500", bg: "bg-rose-400", ring: "ring-rose-400" };
};

export default function ResumeResult({ data, onReset }) {
  const [activeTab, setActiveTab] = useState("overview");
  const { score, skills, strengths, weaknesses, suggestions, job_roles, createdAt } = data;
  const cfg = scoreConfig(score);
  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (score / 100) * circumference;

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "details", label: "Details" },
    { id: "roles", label: "Job Roles" },
  ];

  return (
    <div className="animate-slide-up space-y-6">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl text-ink-900">Analysis Complete</h2>
          {createdAt && (
            <p className="text-xs text-ink-400 font-body mt-0.5">
              {new Date(createdAt).toLocaleDateString("en-US", {
                month: "long", day: "numeric", year: "numeric",
                hour: "2-digit", minute: "2-digit",
              })}
            </p>
          )}
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-ink-200 text-sm font-body text-ink-600 hover:bg-ink-50 hover:border-ink-400 transition-all"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          New Resume
        </button>
      </div>

      {/* Score Card */}
      <div className="bg-ink-950 rounded-3xl p-6 text-white flex items-center gap-8">
        {/* SVG Gauge */}
        <div className="relative flex-shrink-0">
          <svg width="100" height="100" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="#3d3330" strokeWidth="8" />
            <circle
              cx="50" cy="50" r="40" fill="none"
              stroke={score >= 75 ? "#84a98c" : score >= 60 ? "#fbbf24" : "#f87171"}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform="rotate(-90 50 50)"
              style={{ transition: "stroke-dashoffset 1s ease" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-2xl font-bold leading-none">{score}</span>
            <span className="font-body text-xs text-ink-400 mt-0.5">/ 100</span>
          </div>
        </div>

        <div className="flex-1">
          <p className={`font-display text-xl font-semibold ${cfg.color.replace("text-", "text-")}`}
            style={{ color: score >= 75 ? "#84a98c" : score >= 60 ? "#fbbf24" : "#f87171" }}>
            {cfg.label}
          </p>
          <p className="font-body text-sm text-ink-300 mt-1 leading-relaxed">
            Your resume scored <strong className="text-white">{score}/100</strong>.{" "}
            {score >= 75
              ? "Great foundation — a few tweaks will make it stand out."
              : score >= 50
              ? "Room for improvement — focus on the suggestions below."
              : "Significant revisions recommended — see detailed feedback."}
          </p>

          {/* Mini skill pills */}
          {skills?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {skills.slice(0, 5).map((skill) => (
                <span key={skill} className="px-2 py-0.5 rounded-full bg-ink-800 text-ink-300 text-xs font-body">
                  {skill}
                </span>
              ))}
              {skills.length > 5 && (
                <span className="px-2 py-0.5 rounded-full bg-ink-800 text-ink-500 text-xs font-body">
                  +{skills.length - 5} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-ink-100 rounded-2xl">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 px-4 rounded-xl text-sm font-body font-medium transition-all duration-200 ${
              activeTab === tab.id
                ? "bg-white text-ink-900 shadow-sm"
                : "text-ink-500 hover:text-ink-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="animate-fade-in" key={activeTab}>
        {activeTab === "overview" && (
          <div className="space-y-4">
            {/* All Skills */}
            <Section title="Extracted Skills" icon="⚡">
              <div className="flex flex-wrap gap-2">
                {skills?.map((skill) => (
                  <span key={skill}
                    className="px-3 py-1 rounded-full bg-ink-900 text-ink-100 text-xs font-body font-medium tracking-wide">
                    {skill}
                  </span>
                ))}
                {(!skills || skills.length === 0) && <EmptyState text="No skills extracted" />}
              </div>
            </Section>

            {/* Strengths */}
            <Section title="Strengths" icon="✦">
              <ul className="space-y-2">
                {strengths?.map((item, i) => (
                  <ListItem key={i} text={item} variant="strength" />
                ))}
                {(!strengths || strengths.length === 0) && <EmptyState text="No strengths found" />}
              </ul>
            </Section>

            {/* Weaknesses */}
            <Section title="Areas for Improvement" icon="△">
              <ul className="space-y-2">
                {weaknesses?.map((item, i) => (
                  <ListItem key={i} text={item} variant="weakness" />
                ))}
                {(!weaknesses || weaknesses.length === 0) && <EmptyState text="No weaknesses identified" />}
              </ul>
            </Section>
          </div>
        )}

        {activeTab === "details" && (
          <div className="space-y-4">
            <Section title="Actionable Suggestions" icon="→">
              <ol className="space-y-3">
                {suggestions?.map((item, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-100 text-amber-700 text-xs font-mono font-bold flex items-center justify-center mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-sm font-body text-ink-700 leading-relaxed">{item}</p>
                  </li>
                ))}
                {(!suggestions || suggestions.length === 0) && <EmptyState text="No suggestions available" />}
              </ol>
            </Section>
          </div>
        )}

        {activeTab === "roles" && (
          <div className="space-y-4">
            <Section title="Suitable Job Roles" icon="◈">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {job_roles?.map((role, i) => (
                  <div key={i}
                    className="p-4 rounded-2xl border border-ink-200 bg-ink-50 hover:border-amber-400 hover:bg-amber-50 transition-all duration-200 group cursor-default">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-400 group-hover:scale-125 transition-transform" />
                      <span className="font-body text-sm font-medium text-ink-800">{role}</span>
                    </div>
                  </div>
                ))}
                {(!job_roles || job_roles.length === 0) && <EmptyState text="No job roles suggested" />}
              </div>
            </Section>
          </div>
        )}
      </div>

      {/* Resume ID */}
      {data._id && (
        <div className="pt-2 border-t border-ink-100">
          <p className="text-xs text-ink-300 font-mono">
            ID: {data._id}
          </p>
        </div>
      )}
    </div>
  );
}

function Section({ title, icon, children }) {
  return (
    <div className="rounded-2xl border border-ink-200 overflow-hidden">
      <div className="px-5 py-3 bg-ink-50 border-b border-ink-200 flex items-center gap-2">
        <span className="text-ink-500 text-sm">{icon}</span>
        <h3 className="font-body font-semibold text-sm text-ink-700 uppercase tracking-widest">{title}</h3>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

function ListItem({ text, variant }) {
  const styles = {
    strength: "border-sage-200 bg-sage-50/50 before:bg-sage-400",
    weakness: "border-rose-100 bg-rose-50/30 before:bg-rose-300",
  };
  const dotColor = variant === "strength" ? "bg-sage-400" : "bg-rose-400";
  return (
    <li className={`flex gap-3 p-3 rounded-xl border ${variant === "strength" ? "border-sage-200 bg-sage-50/50" : "border-rose-100 bg-rose-50/30"}`}>
      <span className={`flex-shrink-0 w-2 h-2 rounded-full mt-1.5 ${dotColor}`} />
      <p className="text-sm font-body text-ink-700 leading-relaxed">{text}</p>
    </li>
  );
}

function EmptyState({ text }) {
  return (
    <p className="text-sm text-ink-400 font-body italic">{text}</p>
  );
}
