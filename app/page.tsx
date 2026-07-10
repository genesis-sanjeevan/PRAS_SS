"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { classify, computeOverallScore, fmtDate, bandPillClass } from "@/lib/scoring";

export default function DashboardPage() {
  const { role, assessments, draft, resetDraft, weightProfiles } = useApp();
  const router = useRouter();

  if (role === "Student") {
    const mine = assessments.filter((a) => a.status === "submitted");
    return (
      <div className="container">
        <h1 className="page-title">My Reports</h1>
        <p className="page-sub">
          View your placement-readiness report and recommended training plan.
        </p>
        {mine.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="big">No report available yet</div>
              <div>Your trainer will publish a report after your assessment interview.</div>
            </div>
          </div>
        ) : (
          mine.map((a) => {
            const overall = computeOverallScore(a, weightProfiles);
            const band = classify(overall);
            return (
              <div key={a.id} className="card">
                <h2>{a.student.fullName}</h2>
                <p className="card-sub">
                  {a.student.college} · {a.student.degree} {a.student.specialization}
                </p>
                <span className={`pill ${bandPillClass(band.band)}`}>
                  {overall}/100 — {band.label}
                </span>
                <br />
                <Link href={`/report/${a.id}`} className="btn btn-outline" style={{ marginTop: 14 }}>
                  View Full Report
                </Link>
              </div>
            );
          })
        )}
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 6 }}>
        <div>
          <h1 className="page-title">Assessment Dashboard</h1>
          <p className="page-sub">
            {role === "Placement Officer"
              ? "Review and compare submitted student assessments."
              : "Create, continue, and review student placement-readiness assessments."}
          </p>
        </div>
      </div>

      {role === "Trainer" && (
        <div style={{ marginBottom: 20, display: "flex", gap: 10 }}>
          <button
            className="btn btn-primary"
            onClick={() => {
              resetDraft();
              router.push("/register");
            }}
          >
            + New Student Assessment
          </button>
        </div>
      )}

      {role === "Trainer" && draft.status === "draft" && draft.student.fullName && (
        <div className="card">
          <h2>Continue draft</h2>
          <p className="card-sub">
            {draft.student.fullName} — {draft.student.college || "—"}
          </p>
          <button className="btn btn-ledger" onClick={() => router.push("/register")}>
            Resume Assessment
          </button>
        </div>
      )}

      <div className="card">
        <h2>Submitted Assessments</h2>
        <p className="card-sub">{assessments.length} record(s) this session</p>
        {assessments.length === 0 ? (
          <div className="empty-state">
            <div className="big">No assessments yet</div>
            <div>Once a trainer submits an interview, the student&apos;s report will appear here.</div>
          </div>
        ) : (
          <table className="list">
            <thead>
              <tr>
                <th>Student</th>
                <th>College / Degree</th>
                <th>Specialization</th>
                <th>Score</th>
                <th>Status</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {[...assessments]
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((a) => {
                  const overall = computeOverallScore(a, weightProfiles);
                  const band = classify(overall);
                  return (
                    <tr key={a.id}>
                      <td>
                        <strong>{a.student.fullName}</strong>
                        <br />
                        <span className="badge-outline">{a.student.registerNo}</span>
                      </td>
                      <td>
                        {a.student.college}
                        <br />
                        <span className="helptext">{a.student.degree}</span>
                      </td>
                      <td>{a.student.specialization}</td>
                      <td>
                        <span className={`pill ${bandPillClass(band.band)}`}>{overall}/100</span>
                      </td>
                      <td>{a.status === "submitted" ? "Submitted" : "Draft"}</td>
                      <td>{fmtDate(a.createdAt)}</td>
                      <td>
                        <Link
                          href={`/report/${a.id}`}
                          className="btn btn-outline"
                          style={{ padding: "6px 12px", fontSize: 12.5 }}
                        >
                          View Report
                        </Link>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
