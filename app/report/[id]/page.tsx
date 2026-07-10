"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  classify,
  computeOverallScore,
  computeIndices,
  topStrengths,
  topDevelopmentAreas,
  recommendedCareers,
  developmentFlags,
  narrativeSummary,
  priorityFor,
  durationFor,
  fmtDate,
  bandFillClass,
} from "@/lib/scoring";

export default function ReportPage() {
  const params = useParams();
  const id = params.id as string;
  const { assessments, draft, weightProfiles } = useApp();

  const a = assessments.find((x) => x.id === id) || (draft.id === id ? draft : null);

  if (!a || !a.student.fullName) {
    return (
      <div className="container">
        <div className="empty-state">
          <div className="big">No report selected</div>
        </div>
      </div>
    );
  }

  const overall = computeOverallScore(a, weightProfiles);
  const band = classify(overall);
  const indices = computeIndices(a, weightProfiles);
  const strengths = topStrengths(a, 3);
  const gaps = topDevelopmentAreas(a, 3);
  const careers = recommendedCareers(a);
  const flags = developmentFlags(a);
  const narrative = narrativeSummary(a, overall, band);
  const reportId = "RPT-" + a.id.split("-")[1];

  const trainingRows = (flags.length ? flags : topDevelopmentAreas(a, 2)).map((f) => {
    const p = priorityFor(f.score);
    return { suggestion: f.suggestion, priority: p, duration: durationFor(p) };
  });

  return (
    <div className="container">
      <div className="btn-row no-print" style={{ marginTop: 0, marginBottom: 16 }}>
        <Link href="/" className="btn btn-outline">
          ← Back to Dashboard
        </Link>
        <div className="right">
          <button className="btn btn-ledger" onClick={() => window.print()}>
            Export / Print PDF
          </button>
        </div>
      </div>

      <div className="report-sheet">
        <div className="report-header">
          <div className="org">
            <div className="seal">S</div>
            <div>
              <div className="org-name">Synergy Squad</div>
              <div className="org-tag">Placement Readiness Report</div>
            </div>
          </div>
          <div className="meta">
            <div>Report ID: {reportId}</div>
            <div>Assessment Date: {fmtDate(a.createdAt)}</div>
            <div>College: {a.student.college || "—"}</div>
          </div>
        </div>

        <div className="report-body">
          <div className="report-section">
            <h3>Student Profile</h3>
            <div className="profile-grid">
              <div>
                <span>Student ID</span>
                {a.student.studentId}
              </div>
              <div>
                <span>Name</span>
                {a.student.fullName}
              </div>
              <div>
                <span>Register No.</span>
                {a.student.registerNo}
              </div>
              <div>
                <span>Degree</span>
                {a.student.degree} — {a.student.specialization}
              </div>
              <div>
                <span>College</span>
                {a.student.college}
              </div>
              <div>
                <span>Year of Study</span>
                {a.student.yearOfStudy}
              </div>
              <div>
                <span>Email</span>
                {a.student.email}
              </div>
              <div>
                <span>Mobile</span>
                {a.student.mobile}
              </div>
            </div>
          </div>

          <div className="report-section">
            <h3>Assessment Summary</h3>
            <div className="score-hero">
              <div className="score-badge">
                <div className="num">{overall}</div>
                <div className="of">OUT OF 100</div>
              </div>
              <div>
                <div
                  className="score-status"
                  style={{
                    color:
                      overall >= 80
                        ? "var(--confidence)"
                        : overall >= 60
                          ? "var(--caution)"
                          : "var(--risk)",
                  }}
                >
                  {band.label}
                </div>
                <div className="score-narrative">{narrative}</div>
              </div>
            </div>
          </div>

          <div className="report-section">
            <h3>Readiness Indices</h3>
            {Object.entries(indices).map(([name, val]) => (
              <div key={name} className="index-row">
                <div className="index-head">
                  <span className="name">{name}</span>
                  <span className="val">{val}</span>
                </div>
                <div className="ruler">
                  <div
                    className={`ruler-fill ${bandFillClass(val)}`}
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="report-section two-col">
            <div>
              <h3>Top Strengths</h3>
              <ul className="chip-list">
                {strengths.map((s) => (
                  <li key={s.category}>
                    <span className="chip-dot dot-confidence" />
                    <div>
                      <strong>{s.category}</strong> — {s.score}/100. A core asset to lead with in
                      interviews.
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Development Areas</h3>
              <ul className="chip-list">
                {gaps.map((g) => (
                  <li key={g.category}>
                    <span className="chip-dot dot-risk" />
                    <div>
                      <strong>{g.category}</strong> — {g.score}/100. {g.suggestion}.
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="report-section">
            <h3>Recommended Career Paths</h3>
            <table className="career">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Suitability</th>
                  <th>Why it fits</th>
                  <th>Skill to strengthen</th>
                </tr>
              </thead>
              <tbody>
                {careers.map((c) => (
                  <tr key={c.role}>
                    <td>
                      <strong>{c.role}</strong>
                    </td>
                    <td className="suit-score">{c.suitability}/100</td>
                    <td>{c.reason}</td>
                    <td>{c.strengthenSkill}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="report-section">
            <h3>Recommended Training Plan</h3>
            <table className="training">
              <thead>
                <tr>
                  <th>Training Area</th>
                  <th>Priority</th>
                  <th>Suggested Duration</th>
                </tr>
              </thead>
              <tbody>
                {trainingRows.length ? (
                  trainingRows.map((f, i) => (
                    <tr key={i}>
                      <td>{f.suggestion}</td>
                      <td className={`priority-${f.priority.toLowerCase()}`}>{f.priority}</td>
                      <td>{f.duration}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3}>
                      No focused training required — all categories are within a healthy range.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="report-section two-col">
            <div>
              <h3>Trainer Remarks</h3>
              <div className="remarks-box">{a.trainerRemarks || "—"}</div>
            </div>
            <div>
              <h3>Final Recommendation</h3>
              <span className="final-rec">{a.finalRecommendation}</span>
            </div>
          </div>
        </div>

        <div className="report-footer">
          <div>Assessed by: {a.trainerName || "—"} · Synergy Squad</div>
          <div>v1.0 · This report supports career guidance and does not constitute a final hiring decision.</div>
        </div>
      </div>
    </div>
  );
}
