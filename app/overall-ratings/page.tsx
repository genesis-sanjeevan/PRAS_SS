"use client";

import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { OVERALL_TRAITS } from "@/lib/data";
import { CATEGORIES } from "@/lib/data";

export default function OverallRatingsPage() {
  const { draft, setDraft, upsertDraft, setCurrentCategory } = useApp();
  const router = useRouter();

  const setRating = (trait: string, v: number) => {
    setDraft({
      ...draft,
      overallRatings: { ...draft.overallRatings, [trait]: v },
    });
    upsertDraft();
  };

  return (
    <div className="container narrow">
      <h1 className="page-title">Overall Interviewer Ratings</h1>
      <p className="page-sub">
        Holistic impressions across the full interview — feeds the Professional Behavior index.
      </p>

      <div className="card">
        {OVERALL_TRAITS.map((trait) => (
          <div key={trait} className="question-block">
            <p className="question-text">{trait}</p>
            <div className="score-options">
              {[1, 2, 3, 4, 5].map((v) => (
                <div
                  key={v}
                  className={`score-opt ${draft.overallRatings[trait] === v ? "selected" : ""}`}
                  onClick={() => setRating(trait, v)}
                >
                  {v}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="btn-row no-print">
        <button
          className="btn btn-outline"
          onClick={() => {
            setCurrentCategory(CATEGORIES.length - 1);
            router.push("/assessment");
          }}
        >
          ← Back to Categories
        </button>
        <button
          className="btn btn-primary"
          onClick={() => {
            if (Object.values(draft.overallRatings).some((v) => v === null)) {
              alert("Please rate all overall-impression traits before continuing.");
              return;
            }
            router.push("/review");
          }}
        >
          Continue to Review →
        </button>
      </div>
    </div>
  );
}
