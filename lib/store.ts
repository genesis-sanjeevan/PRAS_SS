import type { Assessment } from "./types";
import { WEIGHT_PROFILES } from "./data";
import { classify, computeOverallScore } from "./scoring";

/** In-memory store used when DATABASE_URL is not configured (demo / local mode). */
const assessments: Assessment[] = [];
let weightProfiles = JSON.parse(JSON.stringify(WEIGHT_PROFILES)) as Record<
  string,
  Record<string, number>
>;

export const memoryStore = {
  getAssessments() {
    return [...assessments];
  },

  getAssessment(id: string) {
    return assessments.find((a) => a.id === id) ?? null;
  },

  upsertAssessment(assessment: Assessment) {
    const idx = assessments.findIndex((a) => a.id === assessment.id);
    if (idx >= 0) assessments[idx] = assessment;
    else assessments.push(assessment);
    return assessment;
  },

  getWeightProfiles() {
    return weightProfiles;
  },

  setWeightProfiles(profiles: Record<string, Record<string, number>>) {
    weightProfiles = profiles;
  },

  getDashboardSummary() {
    const submitted = assessments.filter((a) => a.status === "submitted");
    const scores = submitted.map((a) => computeOverallScore(a, weightProfiles));
    const average =
      scores.length > 0
        ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
        : null;
    const bandCounts: Record<string, number> = {};
    submitted.forEach((a, i) => {
      const band = classify(scores[i]).label;
      bandCounts[band] = (bandCounts[band] || 0) + 1;
    });
    const byBand = Object.entries(bandCounts).map(([classification, n]) => ({
      classification,
      n,
    }));
    const atRisk = submitted
      .map((a, i) => ({
        report_number: `RPT-${a.id.split("-")[1]}`,
        full_name: a.student.fullName,
        register_no: a.student.registerNo,
        overall_score: scores[i],
      }))
      .filter((r) => r.overall_score < 60)
      .sort((a, b) => a.overall_score - b.overall_score)
      .slice(0, 25);
    return {
      total_assessments: submitted.length,
      average_score: average,
      byBand,
      atRisk,
    };
  },
};
