/**
 * Scoring engine — mirrors the logic in the front-end reference app so that
 * results are identical whether computed client-side (demo) or server-side
 * (production). Category scores are 0-100, derived from five 1-5 answers.
 */

const BANDS = [
  { min: 90, max: 100, label: 'Outstanding – Immediate Placement Ready' },
  { min: 80, max: 89, label: 'Placement Ready' },
  { min: 70, max: 79, label: 'Nearly Ready – Needs Some Training' },
  { min: 60, max: 69, label: 'Focused Skill Development Needed' },
  { min: 0, max: 59, label: 'Not Yet Placement Ready' }
];

function classify(score) {
  return BANDS.find((b) => score >= b.min && score <= b.max) || BANDS[BANDS.length - 1];
}

// scoresByCategory: { categoryId: [s1..s5] }  -> { categoryId: 0-100 }
function categoryScores(scoresByCategory) {
  const out = {};
  for (const [catId, scores] of Object.entries(scoresByCategory)) {
    const filled = scores.filter((s) => s !== null && s !== undefined);
    out[catId] = filled.length
      ? Math.round(((filled.reduce((a, b) => a + b, 0) / filled.length - 1) / 4) * 100)
      : null;
  }
  return out;
}

// weights: { categoryId: multiplier }, catScores: { categoryId: 0-100|null }
function weightedCategoryComposite(catScores, weights) {
  let wsum = 0, tot = 0;
  for (const [catId, score] of Object.entries(catScores)) {
    if (score === null) continue;
    const w = weights[catId] ?? 1.0;
    wsum += score * w;
    tot += w;
  }
  return tot > 0 ? wsum / tot : 0;
}

function interviewerComposite(overallRatings) {
  const vals = Object.values(overallRatings).filter((v) => v !== null && v !== undefined);
  if (!vals.length) return null;
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  return Math.round(((avg - 1) / 4) * 100);
}

// Overall = 85% weighted category composite + 15% interviewer-impression composite.
function overallScore(catScores, weights, overallRatings) {
  const catComposite = weightedCategoryComposite(catScores, weights);
  const interviewer = interviewerComposite(overallRatings);
  if (interviewer === null) return Math.round(catComposite);
  return Math.round(catComposite * 0.85 + interviewer * 0.15);
}

function priorityFor(score) {
  if (score < 50) return 'High';
  if (score < 65) return 'Medium';
  return 'Low';
}
function durationFor(priority) {
  return priority === 'High' ? '3-4 weeks' : priority === 'Medium' ? '2 weeks' : '1 week';
}

module.exports = {
  BANDS,
  classify,
  categoryScores,
  weightedCategoryComposite,
  interviewerComposite,
  overallScore,
  priorityFor,
  durationFor
};
