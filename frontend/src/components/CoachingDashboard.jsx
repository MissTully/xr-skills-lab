import { useState, useEffect } from "react";
import {
  Star,
  TrendingUp,
  TrendingDown,
  MessageSquare,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Award,
  Target,
  Lightbulb,
  Crosshair,
  History,
} from "lucide-react";

const HISTORY_KEY = "cookie_progress_history";

const CATEGORY_META = {
  greeting_hold: { icon: "👋", color: "blue" },
  empathy_rapport: { icon: "💛", color: "amber" },
  tech_support: { icon: "💻", color: "purple" },
  medication_adherence: { icon: "💊", color: "green" },
  appointment_management: { icon: "📅", color: "cyan" },
  professional_closure: { icon: "🤝", color: "teal" },
};

function StarRating({ score, max = 5, size = "md" }) {
  const starSize = size === "lg" ? "w-7 h-7" : "w-5 h-5";
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          className={`${starSize} ${
            i < Math.round(score)
              ? "fill-cookie-400 text-cookie-400"
              : "fill-gray-200 text-gray-200"
          }`}
        />
      ))}
    </div>
  );
}

function ScoreBar({ score, max = 5 }) {
  const pct = (score / max) * 100;
  const color =
    score >= 4
      ? "bg-green-500"
      : score >= 3
      ? "bg-amber-500"
      : "bg-red-500";
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-sm font-semibold text-gray-700 w-8 text-right">
        {score.toFixed(1)}
      </span>
    </div>
  );
}

function ImprovementItem({ item }) {
  // Handle both old string format and new object format
  if (typeof item === "string") {
    return (
      <li className="text-sm text-gray-700 flex items-start gap-2">
        <span className="text-amber-500 mt-0.5 flex-shrink-0">→</span>
        {item}
      </li>
    );
  }
  return (
    <li className="space-y-2">
      <div className="text-sm text-gray-700 flex items-start gap-2">
        <span className="text-amber-500 mt-0.5 flex-shrink-0">→</span>
        <span>{item.issue}</span>
      </div>
      {item.try_saying && (
        <div className="ml-4 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
          <p className="text-xs font-semibold text-blue-600 mb-0.5 uppercase tracking-wide">
            Try saying
          </p>
          <p className="text-sm italic text-blue-900">"{item.try_saying}"</p>
        </div>
      )}
      {item.why && (
        <p className="ml-4 text-xs text-gray-500 leading-relaxed">{item.why}</p>
      )}
    </li>
  );
}

function ProgressSparkline({ history }) {
  if (history.length < 2) return null;

  const scores = history.map((h) => h.overall_score);
  const min = Math.max(0, Math.min(...scores) - 0.5);
  const max = Math.min(5, Math.max(...scores) + 0.5);
  const range = max - min || 1;
  const W = 200;
  const H = 48;
  const pad = 8;

  const points = scores.map((s, i) => {
    const x = pad + (i / (scores.length - 1)) * (W - pad * 2);
    const y = H - pad - ((s - min) / range) * (H - pad * 2);
    return `${x},${y}`;
  });

  const lastScore = scores[scores.length - 1];
  const prevScore = scores[scores.length - 2];
  const trend = lastScore - prevScore;

  return (
    <div className="flex items-center gap-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-32 h-10" preserveAspectRatio="none">
        <polyline
          points={points.join(" ")}
          fill="none"
          stroke="#f59e0b"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {scores.map((s, i) => {
          const [x, y] = points[i].split(",").map(Number);
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i === scores.length - 1 ? 4 : 2.5}
              fill={i === scores.length - 1 ? "#f59e0b" : "#fcd34d"}
            />
          );
        })}
      </svg>
      <span
        className={`text-xs font-medium flex items-center gap-0.5 ${
          trend > 0 ? "text-green-600" : trend < 0 ? "text-red-500" : "text-gray-400"
        }`}
      >
        {trend > 0 ? "▲" : trend < 0 ? "▼" : "—"}
        {trend !== 0 ? Math.abs(trend).toFixed(1) : "No change"}
      </span>
    </div>
  );
}

function ProgressHistory({ history }) {
  if (history.length === 0) return null;

  const ratingColor = (rating) =>
    rating === "Exemplary"
      ? "text-green-700 bg-green-100"
      : rating === "Proficient"
      ? "text-blue-700 bg-blue-100"
      : rating === "Developing"
      ? "text-amber-700 bg-amber-100"
      : "text-red-700 bg-red-100";

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-gray-500" />
          <h3 className="font-semibold text-gray-900">Your Progress</h3>
        </div>
        {history.length >= 2 && <ProgressSparkline history={history} />}
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {history.map((entry, i) => {
          const isLatest = i === history.length - 1;
          const date = new Date(entry.date);
          const label = date.toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          });
          return (
            <div
              key={i}
              className={`flex-shrink-0 rounded-lg p-3 text-center min-w-[72px] border ${
                isLatest
                  ? "border-cookie-400 bg-cookie-50"
                  : "border-gray-100 bg-gray-50"
              }`}
            >
              <p className="text-xs text-gray-500 mb-1">
                {isLatest ? "Latest" : label}
              </p>
              <p
                className={`text-xl font-bold ${
                  isLatest ? "text-cookie-600" : "text-gray-700"
                }`}
              >
                {entry.overall_score.toFixed(1)}
              </p>
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${ratingColor(entry.overall_rating)}`}
              >
                {entry.overall_rating}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function CoachingDashboard({ transcript, scores, onRetry }) {
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [showTranscript, setShowTranscript] = useState(false);
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    } catch {
      return [];
    }
  });

  // Save this attempt to history whenever a real score arrives
  useEffect(() => {
    if (!scores || scores.overall_score === 0) return;
    const entry = {
      date: new Date().toISOString(),
      overall_score: scores.overall_score,
      overall_rating: scores.overall_rating,
      categories: (scores.categories || []).map((c) => ({
        id: c.id,
        name: c.name,
        score: c.score,
      })),
    };
    setHistory((prev) => {
      // Avoid double-saving on re-render
      const last = prev[prev.length - 1];
      if (last && Math.abs(new Date(last.date) - new Date(entry.date)) < 5000) {
        return prev;
      }
      const updated = [...prev, entry].slice(-10);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  }, [scores]);

  // Handle loading / missing scores
  if (!scores) {
    return (
      <div className="max-w-3xl mx-auto text-center py-16 space-y-4">
        <div className="text-6xl">📋</div>
        <h2 className="text-2xl font-bold text-gray-900">
          Scoring Unavailable
        </h2>
        <p className="text-gray-600 max-w-md mx-auto">
          We couldn't score this call — either the conversation was too short or
          the scoring service is unavailable. Try having a longer conversation
          next time.
        </p>
        <button onClick={onRetry} className="btn-primary mt-4">
          <RotateCcw className="w-4 h-4 mr-2 inline" />
          Try Again
        </button>
      </div>
    );
  }

  const rating = scores.overall_rating || "Developing";
  const ratingColor =
    rating === "Exemplary"
      ? "text-green-600 bg-green-50 border-green-200"
      : rating === "Proficient"
      ? "text-blue-600 bg-blue-50 border-blue-200"
      : rating === "Developing"
      ? "text-amber-600 bg-amber-50 border-amber-200"
      : "text-red-600 bg-red-50 border-red-200";

  const priorityFocus = scores.priority_focus;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-gray-900">
          Call Performance Review
        </h2>
        <p className="text-gray-600">
          Here's how you did with Margaret Ellis
        </p>
      </div>

      {/* Overall Score Card */}
      <div className="card text-center space-y-4">
        <div
          className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-medium ${ratingColor}`}
        >
          <Award className="w-4 h-4" />
          {rating}
        </div>
        <div className="flex items-center justify-center gap-3">
          <span className="text-5xl font-bold text-gray-900">
            {(scores.overall_score || 0).toFixed(1)}
          </span>
          <div className="text-left">
            <StarRating score={scores.overall_score || 0} size="lg" />
            <p className="text-sm text-gray-500 mt-1">out of 5.0</p>
          </div>
        </div>
      </div>

      {/* Priority Focus — #1 thing to work on */}
      {priorityFocus && (
        <div className="card border-2 border-amber-300 bg-amber-50">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 bg-amber-400 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <Crosshair className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-0.5">
                #1 Focus for Next Time
              </p>
              <p className="font-semibold text-gray-900">
                {priorityFocus.category_name}
              </p>
              <p className="text-sm text-gray-700 mt-1 leading-relaxed">
                {priorityFocus.reason}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Strengths & Improvements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Strengths */}
        <div className="card">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-5 h-5 text-green-600" />
            <h3 className="font-semibold text-gray-900">What Went Well</h3>
          </div>
          <ul className="space-y-2">
            {(scores.strengths || []).map((s, i) => (
              <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                {s}
              </li>
            ))}
            {(!scores.strengths || scores.strengths.length === 0) && (
              <li className="text-sm text-gray-400 italic">No specific strengths noted</li>
            )}
          </ul>
        </div>

        {/* Improvements */}
        <div className="card">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-5 h-5 text-amber-600" />
            <h3 className="font-semibold text-gray-900">Areas to Grow</h3>
          </div>
          <ul className="space-y-3">
            {(scores.improvements || []).map((item, i) => (
              <ImprovementItem key={i} item={item} />
            ))}
            {(!scores.improvements || scores.improvements.length === 0) && (
              <li className="text-sm text-gray-400 italic">No specific improvements noted</li>
            )}
          </ul>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">
          Category Breakdown
        </h3>
        <div className="space-y-3">
          {(scores.categories || []).map((cat) => {
            const meta = CATEGORY_META[cat.id] || { icon: "📊", color: "gray" };
            const isExpanded = expandedCategory === cat.id;
            const isFocus = priorityFocus && cat.id === priorityFocus.category_id;
            return (
              <div
                key={cat.id}
                className={`border rounded-lg overflow-hidden ${
                  isFocus ? "border-amber-300" : "border-gray-100"
                }`}
              >
                <button
                  onClick={() =>
                    setExpandedCategory(isExpanded ? null : cat.id)
                  }
                  className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors text-left"
                >
                  <span className="text-xl">{meta.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-gray-900">
                        {cat.name}
                      </p>
                      {isFocus && (
                        <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-medium">
                          Focus
                        </span>
                      )}
                    </div>
                    <ScoreBar score={cat.score || 0} />
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  )}
                </button>
                {isExpanded && cat.feedback && (
                  <div className="px-3 pb-3 pt-1 border-t border-gray-100">
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {cat.feedback}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Notable Moments */}
      {scores.notable_moments && scores.notable_moments.length > 0 && (
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare className="w-5 h-5 text-medical-600" />
            <h3 className="font-semibold text-gray-900">Notable Moments</h3>
          </div>
          <div className="space-y-3">
            {scores.notable_moments.map((moment, i) => (
              <div
                key={i}
                className={`rounded-lg p-3 border-l-4 ${
                  moment.assessment === "positive"
                    ? "bg-green-50 border-green-400"
                    : moment.assessment === "negative"
                    ? "bg-red-50 border-red-400"
                    : "bg-amber-50 border-amber-400"
                }`}
              >
                <p className="text-sm italic text-gray-700">
                  "{moment.quote}"
                </p>
                <p className="text-xs text-gray-500 mt-1">{moment.context}</p>
                <p className="text-sm text-gray-800 mt-1 font-medium">
                  {moment.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Coaching Summary */}
      {scores.coaching_summary && (
        <div className="card bg-medical-50 border-medical-200">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="w-5 h-5 text-medical-600" />
            <h3 className="font-semibold text-medical-900">
              Coach's Summary
            </h3>
          </div>
          <p className="text-sm text-medical-800 leading-relaxed">
            {scores.coaching_summary}
          </p>
        </div>
      )}

      {/* Progress History */}
      <ProgressHistory history={history} />

      {/* Transcript Toggle */}
      <div className="card">
        <button
          onClick={() => setShowTranscript(!showTranscript)}
          className="w-full flex items-center justify-between"
        >
          <span className="font-medium text-gray-700">Full Transcript</span>
          {showTranscript ? (
            <ChevronUp className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-400" />
          )}
        </button>
        {showTranscript && (
          <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 max-h-80 overflow-y-auto">
            {transcript.map((msg, i) => (
              <div key={i} className="text-sm">
                <span
                  className={`font-medium ${
                    msg.role === "ma" ? "text-medical-600" : "text-gray-600"
                  }`}
                >
                  {msg.role === "ma" ? "You: " : "Mrs. Ellis: "}
                </span>
                <span className="text-gray-700">{msg.text}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 justify-center pb-8">
        <button onClick={onRetry} className="btn-primary flex items-center gap-2">
          <RotateCcw className="w-4 h-4" />
          Try Again
        </button>
      </div>
    </div>
  );
}
