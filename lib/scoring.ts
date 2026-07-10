import {
  BANDS,
  CATEGORIES,
  CAREER_DB,
  careerKeyFor,
  FINAL_RECS,
  getWeightProfile,
  OVERALL_TRAITS,
} from "./data";
import type { Assessment } from "./types";

export { BANDS };

export function classify(score: number) {
  return BANDS.find((b) => score >= b.min && score <= b.max) || BANDS[BANDS.length - 1];
}

export function categoryScores(scoresByCategory: Record<string | number, number[]>) {
  const out: Record<string | number, number | null> = {};
  for (const [catId, scores] of Object.entries(scoresByCategory)) {
    const filled = scores.filter((s) => s !== null && s !== undefined);
    out[catId] = filled.length
      ? Math.round(((filled.reduce((a, b) => a + b, 0) / filled.length - 1) / 4) * 100)
      : null;
  }
  return out;
}

export function weightedCategoryComposite(
  catScores: Record<string | number, number | null>,
  weights: Record<string | number, number>
) {
  let wsum = 0,
    tot = 0;
  for (const [catId, score] of Object.entries(catScores)) {
    if (score === null) continue;
    const w = weights[catId] ?? 1.0;
    wsum += score * w;
    tot += w;
  }
  return tot > 0 ? wsum / tot : 0;
}

export function interviewerComposite(overallRatings: Record<string, number | null>) {
  const vals = Object.values(overallRatings).filter((v) => v !== null && v !== undefined) as number[];
  if (!vals.length) return null;
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  return Math.round(((avg - 1) / 4) * 100);
}

export function overallScore(
  catScores: Record<string | number, number | null>,
  weights: Record<string | number, number>,
  overallRatings: Record<string, number | null>
) {
  const catComposite = weightedCategoryComposite(catScores, weights);
  const interviewer = interviewerComposite(overallRatings);
  if (interviewer === null) return Math.round(catComposite);
  return Math.round(catComposite * 0.85 + interviewer * 0.15);
}

export function priorityFor(score: number) {
  if (score < 50) return "High";
  if (score < 65) return "Medium";
  return "Low";
}

export function durationFor(priority: string) {
  return priority === "High" ? "3-4 weeks" : priority === "Medium" ? "2 weeks" : "1 week";
}

// Client-side scoring helpers (key-based categories)
export function categoryScore(assessment: Assessment, categoryKey: string) {
  const cat = CATEGORIES.find((c) => c.key === categoryKey);
  if (!cat) return null;
  const resp = assessment.responses.find((r) => r.categoryId === cat.id);
  const filled = resp?.scores.filter((s) => s !== null && s !== undefined) ?? [];
  if (filled.length === 0) return null;
  const avg = filled.reduce((a, b) => a + b, 0) / filled.length;
  return Math.round(((avg - 1) / 4) * 100);
}

export function allCategoryScores(assessment: Assessment) {
  const out: Record<string, number | null> = {};
  CATEGORIES.forEach((c) => {
    out[c.key] = categoryScore(assessment, c.key);
  });
  return out;
}

export function isFullyScored(assessment: Assessment) {
  return assessment.responses.every((r) => r.scores.every((s) => s !== null && s !== undefined));
}

export function overallInterviewerAvg(assessment: Assessment) {
  const vals = Object.values(assessment.overallRatings).filter(
    (v) => v !== null && v !== undefined
  ) as number[];
  if (vals.length === 0) return null;
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  return Math.round(((avg - 1) / 4) * 100);
}

export function computeOverallScore(
  assessment: Assessment,
  weightProfileSet?: Record<string, Record<string, number>>
) {
  const spec = assessment.student.specialization || "General";
  const weights =
    (weightProfileSet && weightProfileSet[spec]) || getWeightProfile(spec);
  const scores = allCategoryScores(assessment);
  let wsum = 0,
    tot = 0;
  CATEGORIES.forEach((c) => {
    const s = scores[c.key];
    if (s === null) return;
    const w = weights[c.key] ?? 1.0;
    wsum += s * w;
    tot += w;
  });
  const catComposite = tot > 0 ? wsum / tot : 0;
  const interviewerComposite = overallInterviewerAvg(assessment);
  if (interviewerComposite === null) return Math.round(catComposite);
  return Math.round(catComposite * 0.85 + interviewerComposite * 0.15);
}

export function computeIndices(
  assessment: Assessment,
  weightProfileSet?: Record<string, Record<string, number>>
) {
  const s = allCategoryScores(assessment);
  const interviewer = overallInterviewerAvg(assessment) ?? 0;
  const avgOf = (...keys: string[]) => {
    const vals = keys.map((k) => s[k]).filter((v) => v !== null && v !== undefined) as number[];
    return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  };
  return {
    "Employability Readiness": computeOverallScore(assessment, weightProfileSet),
    "Career Clarity": avgOf("motivation", "vision"),
    Communication: avgOf("communication"),
    "Leadership Potential": avgOf("teamwork", "responsibility"),
    "Learning Agility": avgOf("adaptability"),
    "Professional Behavior": Math.round(((s.integrity || 0) + interviewer) / 2),
    "Team Collaboration": avgOf("teamwork"),
    Integrity: avgOf("integrity"),
  };
}

export function topStrengths(assessment: Assessment, n = 3) {
  const s = allCategoryScores(assessment);
  return CATEGORIES.filter((c) => s[c.key] !== null)
    .map((c) => ({ category: c.title, score: s[c.key] as number }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}

export function topDevelopmentAreas(assessment: Assessment, n = 3) {
  const s = allCategoryScores(assessment);
  return CATEGORIES.filter((c) => s[c.key] !== null)
    .map((c) => ({
      category: c.title,
      score: s[c.key] as number,
      suggestion: c.training,
    }))
    .sort((a, b) => a.score - b.score)
    .slice(0, n);
}

export function developmentFlags(assessment: Assessment) {
  const s = allCategoryScores(assessment);
  return CATEGORIES.filter((c) => s[c.key] !== null && (s[c.key] as number) < 60)
    .map((c) => ({
      category: c.title,
      score: s[c.key] as number,
      suggestion: c.training,
    }))
    .sort((a, b) => a.score - b.score);
}

export function recommendedCareers(assessment: Assessment) {
  const { degree, specialization } = assessment.student;
  const key = careerKeyFor(degree, specialization);
  const roles = CAREER_DB[key] || CAREER_DB.GENERIC;
  const s = allCategoryScores(assessment);
  const catTitle = (k: string) => CATEGORIES.find((c) => c.key === k)?.title ?? k;
  return roles
    .map((r) => {
      const vals = r.primary.map((k) => s[k]).filter((v) => v !== null && v !== undefined) as number[];
      const suitability = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
      const ranked = r.primary.map((k) => ({ k, v: s[k] || 0 })).sort((a, b) => b.v - a.v);
      const strongest = ranked[0];
      const weakest = ranked[ranked.length - 1];
      return {
        role: r.role,
        suitability,
        reason: `Strong ${catTitle(strongest.k).toLowerCase()} (${strongest.v}/100) supports this path.`,
        strengthenSkill: catTitle(weakest.k),
      };
    })
    .sort((a, b) => b.suitability - a.suitability)
    .slice(0, 5);
}

export function narrativeSummary(assessment: Assessment, overall: number, band: { label: string }) {
  const strengths = topStrengths(assessment, 2).map((s) => s.category.toLowerCase());
  const gaps = topDevelopmentAreas(assessment, 2).map((s) => s.category.toLowerCase());
  const name = assessment.student.fullName || "The candidate";
  let text = `${name} scored ${overall}/100, placing them in the "${band.label}" band. `;
  if (strengths.length) text += `Notable strengths include ${strengths.join(" and ")}. `;
  if (gaps.length)
    text += `Focused development is recommended in ${gaps.join(" and ")} to strengthen overall readiness.`;
  return text;
}

export function bandFillClass(score: number) {
  if (score >= 80) return "fill-confidence";
  if (score >= 60) return "fill-caution";
  return "fill-risk";
}

export function bandPillClass(band: string) {
  return "band-" + band;
}

export function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function uid(prefix: string) {
  return prefix + "-" + Math.random().toString(36).slice(2, 7).toUpperCase();
}

export function blankStudent() {
  return {
    studentId: uid("SSQ"),
    registerNo: "",
    fullName: "",
    gender: "",
    dob: "",
    mobile: "",
    email: "",
    college: "",
    degree: "",
    department: "",
    specialization: "",
    yearOfStudy: "",
    cgpa: "",
    hasBacklogs: "No",
    backlogCount: "0",
    preferredIndustry: "",
    preferredRole: "",
    preferredLocation: "",
    higherStudiesPlanned: "No",
    govtJobPrep: "No",
  };
}

export function blankDraft() {
  return {
    id: uid("AST"),
    student: blankStudent(),
    responses: CATEGORIES.map((c) => ({
      categoryId: c.id,
      scores: [null, null, null, null, null] as (number | null)[],
      observationNotes: "",
    })),
    overallRatings: Object.fromEntries(OVERALL_TRAITS.map((t) => [t, null])) as Record<
      string,
      number | null
    >,
    trainerRemarks: "",
    finalRecommendation: FINAL_RECS[0],
    trainerName: "",
    createdAt: new Date().toISOString(),
    status: "draft" as const,
  };
}
