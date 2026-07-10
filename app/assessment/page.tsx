"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { CATEGORIES } from "@/lib/data";

export default function AssessmentPage() {
  const { draft, setDraft, currentCategory, setCurrentCategory, upsertDraft } = useApp();
  const router = useRouter();
  const [guideOpen, setGuideOpen] = useState<Record<string, boolean>>({});

  const idx = currentCategory;
  const cat = CATEGORIES[idx];
  const resp = draft.responses.find((r) => r.categoryId === cat.id)!;

  const setScore = (qi: number, v: number) => {
    const responses = draft.responses.map((r) =>
      r.categoryId === cat.id
        ? { ...r, scores: r.scores.map((s, i) => (i === qi ? v : s)) }
        : r
    );
    setDraft({ ...draft, responses });
    upsertDraft();
  };

  const setNotes = (notes: string) => {
    const responses = draft.responses.map((r) =>
      r.categoryId === cat.id ? { ...r, observationNotes: notes } : r
    );
    setDraft({ ...draft, responses });
  };

  return (
    <div className="container narrow">
      <h1 className="page-title">{draft.student.fullName || "Interview Assessment"}</h1>
      <p className="page-sub">
        Structured interview · scoring 1 (lowest) – 5 (highest) per question. Responses
        auto-save as you go.
      </p>

      <div className="stepper-wrap">
        <div className="stepper-label">
          Category {idx + 1} of {CATEGORIES.length}
        </div>
        <div className="stepper">
          {CATEGORIES.map((c, i) => {
            const filled = draft.responses
              .find((r) => r.categoryId === c.id)!
              .scores.every((s) => s !== null);
            const cls = i === idx ? "current" : filled ? "done" : "";
            return <div key={c.id} className={`step-tab ${cls}`} title={c.title} />;
          })}
        </div>
      </div>

      <div className="card">
        <span className="cat-badge">
          CATEGORY {cat.id} · {cat.key.toUpperCase()}
        </span>
        <h2>{cat.title}</h2>
        <p className="card-sub">{cat.objective}</p>

        {cat.questions.map((q, qi) => (
          <div key={qi} className="question-block">
            <p className="question-text">
              {qi + 1}. {q}
            </p>
            <div className="score-row">
              <div className="score-options">
                {[1, 2, 3, 4, 5].map((v) => (
                  <div
                    key={v}
                    className={`score-opt ${resp.scores[qi] === v ? "selected" : ""}`}
                    onClick={() => setScore(qi, v)}
                  >
                    {v}
                  </div>
                ))}
              </div>
              <span
                className="score-guide-toggle"
                onClick={() =>
                  setGuideOpen((g) => ({ ...g, [`${cat.id}-${qi}`]: !g[`${cat.id}-${qi}`] }))
                }
              >
                Scoring guide
              </span>
            </div>
            <div className={`score-guide ${guideOpen[`${cat.id}-${qi}`] ? "open" : ""}`}>
              {[5, 4, 3, 2, 1].map((v) => (
                <div key={v}>
                  <strong>{v}</strong> — {cat.guide[v]}
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="obs-box">
          <label>Trainer Observations</label>
          <div className="obs-tags">
            {cat.observations.map((o) => (
              <span key={o} className="obs-tag">
                {o}
              </span>
            ))}
          </div>
          <textarea
            placeholder={`Notes on ${cat.observations.join(", ").toLowerCase()}…`}
            value={resp.observationNotes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </div>

      <div className="btn-row no-print">
        <button
          className="btn btn-outline"
          onClick={() => {
            if (idx === 0) router.push("/register");
            else setCurrentCategory(idx - 1);
          }}
        >
          {idx === 0 ? "← Back to Student Info" : "← Previous Category"}
        </button>
        <div className="right">
          <button
            className="btn btn-outline"
            onClick={() => {
              upsertDraft();
              router.push("/");
            }}
          >
            Save & Exit
          </button>
          <button
            className="btn btn-primary"
            onClick={() => {
              if (resp.scores.some((s) => s === null)) {
                alert("Please score all 5 questions in this category before continuing.");
                return;
              }
              upsertDraft();
              if (idx === CATEGORIES.length - 1) router.push("/overall-ratings");
              else setCurrentCategory(idx + 1);
            }}
          >
            {idx === CATEGORIES.length - 1 ? "Continue to Overall Ratings →" : "Next Category →"}
          </button>
        </div>
      </div>
    </div>
  );
}
