"use client";

import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { CATEGORIES, DEGREE_SPECIALIZATIONS, BANDS, DEFAULT_WEIGHTS } from "@/lib/data";
import { bandPillClass } from "@/lib/scoring";

export default function AdminPage() {
  const { weightProfiles, setWeightProfiles } = useApp();
  const specs = Array.from(new Set(Object.values(DEGREE_SPECIALIZATIONS).flat()));
  const [selectedSpec, setSelectedSpec] = useState("Marketing");

  const profile = weightProfiles[selectedSpec] || { ...DEFAULT_WEIGHTS };

  const updateWeight = (key: string, value: number) => {
    setWeightProfiles({
      ...weightProfiles,
      [selectedSpec]: { ...profile, [key]: value },
    });
  };

  return (
    <div className="container">
      <h1 className="page-title">Admin Configuration</h1>
      <p className="page-sub">
        Adjust how much each of the 10 categories contributes to the overall employability score,
        per specialization. Changes apply immediately to all reports in this session.
      </p>

      <div className="card">
        <h2>Specialization Weight Profile</h2>
        <p className="card-sub">
          Select a specialization to view/edit its category weightings (0.5×–2.0×).
        </p>
        <select
          style={{
            maxWidth: 280,
            padding: "8px 10px",
            border: "1px solid #CBC3AE",
            borderRadius: 7,
            marginBottom: 10,
          }}
          value={selectedSpec}
          onChange={(e) => setSelectedSpec(e.target.value)}
        >
          {specs.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <div>
          {CATEGORIES.map((c) => {
            const w = profile[c.key] ?? 1.0;
            return (
              <div key={c.key} className="weight-row">
                <div>{c.title}</div>
                <input
                  type="range"
                  min={0.5}
                  max={2.0}
                  step={0.1}
                  value={w}
                  onChange={(e) => updateWeight(c.key, parseFloat(e.target.value))}
                />
                <div style={{ fontFamily: "var(--font-mono)", textAlign: "right" }}>
                  {w.toFixed(1)}×
                </div>
              </div>
            );
          })}
        </div>

        <button
          className="btn btn-primary"
          style={{ marginTop: 16 }}
          onClick={() => alert(`Weight profile for "${selectedSpec}" saved for this session.`)}
        >
          Save Weight Profile
        </button>
      </div>

      <div className="card">
        <h2>Classification Bands</h2>
        <p className="card-sub">
          Overall score thresholds used to determine the placement-readiness status shown on reports.
        </p>
        <table className="list">
          <thead>
            <tr>
              <th>Score Range</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {BANDS.map((b) => (
              <tr key={b.band}>
                <td>
                  {b.min}–{b.max}
                </td>
                <td>
                  <span className={`pill ${bandPillClass(b.band)}`}>{b.label}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
