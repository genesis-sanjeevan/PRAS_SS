"use client";

import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { FINAL_RECS, CATEGORIES } from "@/lib/data";
import { allCategoryScores, isFullyScored, bandFillClass } from "@/lib/scoring";

export default function ReviewPage() {
  const { draft, setDraft, saveAssessment } = useApp();
  const router = useRouter();

  const scores = allCategoryScores(draft);
  const notFullyScored = !isFullyScored(draft);

  const handleSubmit = async () => {
    if (notFullyScored) return;
    const submitted = { ...draft, status: "submitted" as const };
    setDraft(submitted);
    await saveAssessment(submitted);
    router.push(`/report/${submitted.id}`);
  };

  return (
    <div className="container">
      <h1 className="page-title">Review & Submit</h1>
      <p className="page-sub">
        Confirm category scores, add trainer remarks, and choose a final recommendation. All 10
        categories must be scored before a report can be generated.
      </p>

      <div className="card">
        <h2>Category Scores</h2>
        <div className="grid g3">
          {CATEGORIES.map((c) => {
            const sc = scores[c.key];
            return (
              <div key={c.id} className="index-row">
                <div className="index-head">
                  <span className="name">{c.title}</span>
                  <span className="val">{sc === null ? "—" : sc}</span>
                </div>
                <div className="ruler">
                  <div
                    className={`ruler-fill ${sc === null ? "" : bandFillClass(sc)}`}
                    style={{ width: `${sc || 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <h2>Trainer Remarks</h2>
        <p className="card-sub">Up to 500 characters — appears on the final report.</p>
        <textarea
          maxLength={500}
          style={{
            width: "100%",
            minHeight: 90,
            fontFamily: "inherit",
            fontSize: 14,
            padding: 10,
            border: "1px solid #CBC3AE",
            borderRadius: 7,
          }}
          value={draft.trainerRemarks}
          onChange={(e) => setDraft({ ...draft, trainerRemarks: e.target.value })}
        />
        <div className="helptext" style={{ textAlign: "right" }}>
          {draft.trainerRemarks.length}/500
        </div>

        <h2 style={{ marginTop: 20 }}>Final Recommendation</h2>
        <select
          style={{
            width: "100%",
            padding: "9px 11px",
            border: "1px solid #CBC3AE",
            borderRadius: 7,
            fontFamily: "inherit",
            fontSize: 14.5,
          }}
          value={draft.finalRecommendation}
          onChange={(e) => setDraft({ ...draft, finalRecommendation: e.target.value })}
        >
          {FINAL_RECS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {notFullyScored && (
        <div className="section-note" style={{ color: "var(--risk)", borderColor: "var(--risk)" }}>
          All 10 categories must be fully scored before a report can be generated. Return to the
          assessment to complete any remaining questions.
        </div>
      )}

      <div className="btn-row no-print">
        <button className="btn btn-outline" onClick={() => router.push("/overall-ratings")}>
          ← Back to Ratings
        </button>
        <button className="btn btn-primary" onClick={handleSubmit} disabled={notFullyScored}>
          Generate Report →
        </button>
      </div>
    </div>
  );
}
