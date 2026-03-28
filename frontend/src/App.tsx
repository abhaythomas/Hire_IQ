import { useState } from "react";
import { useScreener } from "./hooks/useScreener";
import { ResultPanel } from "./components/ResultPanel";
import "./index.css";

export default function App() {
  const [jd, setJd] = useState("");
  const [resume, setResume] = useState("");
  const { state, result, error, screen, reset } = useScreener();

  const canSubmit = jd.trim().length > 40 && resume.trim().length > 40;

  const handleSubmit = () => {
    if (canSubmit) screen({ jd, resume });
  };

  const handleReset = () => {
    reset();
    setJd("");
    setResume("");
  };

  return (
    <div className="app">

      {/* NAV */}
      <nav className="nav">
        <div className="nav-logo">
          Hire<span>IQ</span>
        </div>
        <div className="nav-tag">AI Resume Screener</div>
      </nav>

      <main className="main">

        {/* HERO */}
        <header className="hero">
          <div className="hero-eyebrow">Powered by LangChain · Groq · Llama 3.3 70B</div>
          <h1 className="hero-title">
            Screen candidates.<br />
            <em>Instantly.</em>
          </h1>
          <p className="hero-sub">
            Paste a job description and resume — HireIQ analyses fit, scores the match,
            and surfaces strengths, gaps, and a recruiter recommendation in seconds.
          </p>
        </header>

        {/* CONTENT */}
        {state === "result" && result ? (
          <ResultPanel result={result} onReset={handleReset} />
        ) : (
          <div className="input-grid">

            {/* JD */}
            <div className="input-col">
              <label className="input-label">Job Description</label>
              <textarea
                className="textarea"
                placeholder="Paste the full job description here..."
                value={jd}
                onChange={(e) => setJd(e.target.value)}
                rows={18}
              />
              <div className="char-count">{jd.length} chars</div>
            </div>

            {/* Resume */}
            <div className="input-col">
              <label className="input-label">Candidate Resume</label>
              <textarea
                className="textarea"
                placeholder="Paste the resume text here..."
                value={resume}
                onChange={(e) => setResume(e.target.value)}
                rows={18}
              />
              <div className="char-count">{resume.length} chars</div>
            </div>

            {/* Submit */}
            <div className="submit-row">
              {state === "error" && (
                <div className="error-msg">⚠ {error}</div>
              )}
              <button
                className={`submit-btn ${state === "loading" ? "loading" : ""}`}
                onClick={handleSubmit}
                disabled={!canSubmit || state === "loading"}
              >
                {state === "loading" ? (
                  <span className="loader-text">
                    <span className="spinner" />
                    Analysing with AI...
                  </span>
                ) : (
                  "→ Screen Resume"
                )}
              </button>
              {!canSubmit && state === "idle" && (
                <div className="hint">Paste both fields to enable screening.</div>
              )}
            </div>

          </div>
        )}
      </main>

      <footer className="footer">
        <span>HireIQ · Built with LangChain, FastAPI, React, TypeScript</span>
        <a href="https://github.com/abhaythomas/hireiq" target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
      </footer>
    </div>
  );
}
