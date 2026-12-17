import { useState, useEffect, useRef } from "react";

export default function RoleFitModal({ isOpen, onClose, email }) {
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    setTimeout(() => textareaRef.current?.focus(), 60);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAnalyze = async (e) => {
    e.preventDefault();
    const clean = jd.trim();
    if (clean.length < 20) {
      setError("Please paste at least 20 characters of a job description.");
      return;
    }

    setError("");
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/match-jd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription: clean }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to analyze job description right now.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error reaching /api/match-jd. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="role-fit-title"
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h2 id="role-fit-title" className="ai-drawer-title">
              Check Role Fit (HR)
            </h2>
            <p className="ai-disclaimer">
              Paste a job description for an honest, grounded scorecard.
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close Check Role Fit modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleAnalyze} className="role-fit-form">
          <textarea
            ref={textareaRef}
            className="field-input"
            rows={5}
            maxLength={4000}
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            placeholder="Paste job requirements, role description, or required stack (max 4000 chars)..."
            aria-label="Job description text"
            disabled={loading}
          />
          <div className="role-fit-actions">
            <span className="char-counter">{jd.length} / 4000</span>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading || jd.trim().length < 20}
            >
              {loading ? "Analyzing Fit…" : "Analyze Fit"}
            </button>
          </div>
        </form>

        {error && (
          <div className="ai-error-box" role="alert">
            <span>{error}</span>
            {email && (
              <a href={`mailto:${email}`} className="ai-error-link">
                Email {email} ↗
              </a>
            )}
          </div>
        )}

        {result && (
          <div className="scorecard" aria-live="polite">
            <div className="scorecard-block">
              <h3 className="drawer-label">Fit Summary</h3>
              <p className="scorecard-summary">{result.fitSummary}</p>
            </div>

            <div className="scorecard-block">
              <h3 className="drawer-label">Matched Skills</h3>
              {result.matchedSkills.length > 0 ? (
                <div className="tag-list">
                  {result.matchedSkills.map((skill) => (
                    <span key={skill} className="tech-tag matched-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="scorecard-muted">No direct skill overlaps detected.</p>
              )}
            </div>

            <div className="scorecard-block">
              <h3 className="drawer-label">Relevant Projects</h3>
              {result.relevantProjects.length > 0 ? (
                <div className="scorecard-projects">
                  {result.relevantProjects.map((proj) => (
                    <div key={proj.name} className="scorecard-proj-item">
                      <div className="scorecard-proj-head">
                        <strong>{proj.name}</strong>
                        {proj.url && (
                          <a
                            href={proj.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ai-error-link"
                          >
                            Live ↗
                          </a>
                        )}
                      </div>
                      <p className="scorecard-muted">{proj.reason}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="scorecard-muted">No project alignment listed for this JD.</p>
              )}
            </div>

            <div className="scorecard-block">
              <h3 className="drawer-label">Honest Notes / Gaps</h3>
              {result.gaps.length > 0 ? (
                <ul className="gaps-list">
                  {result.gaps.map((gap) => (
                    <li key={gap}>{gap}</li>
                  ))}
                </ul>
              ) : (
                <p className="scorecard-muted">No major gaps flagged against listed requirements.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
