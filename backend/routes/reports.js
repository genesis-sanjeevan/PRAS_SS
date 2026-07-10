const express = require('express');
const PDFDocument = require('pdfkit');
const pool = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const engine = require('../scoringEngine');

const router = express.Router();
router.use(authenticate);

async function buildReportData(assessmentId) {
  const { rows: aRows } = await pool.query(
    `SELECT a.*, s.* FROM assessments a JOIN students s ON s.id = a.student_id WHERE a.id = $1`,
    [assessmentId]
  );
  const assessment = aRows[0];
  if (!assessment) return null;

  const { rows: responseRows } = await pool.query(
    `SELECT q.category_id, r.score FROM assessment_responses r
     JOIN questions q ON q.id = r.question_id WHERE r.assessment_id = $1`,
    [assessmentId]
  );
  const scoresByCategory = {};
  responseRows.forEach((r) => {
    scoresByCategory[r.category_id] = scoresByCategory[r.category_id] || [];
    scoresByCategory[r.category_id].push(r.score);
  });
  const catScores = engine.categoryScores(scoresByCategory);

  const { rows: weightRows } = await pool.query(
    'SELECT category_id, weight FROM weight_profiles WHERE specialization = $1',
    [assessment.specialization]
  );
  const weights = {};
  weightRows.forEach((w) => { weights[w.category_id] = parseFloat(w.weight); });

  const { rows: ratingRows } = await pool.query(
    'SELECT trait, score FROM assessment_overall_ratings WHERE assessment_id = $1',
    [assessmentId]
  );
  const overallRatings = {};
  ratingRows.forEach((r) => { overallRatings[r.trait] = r.score; });

  const overall = engine.overallScore(catScores, weights, overallRatings);
  const band = engine.classify(overall);

  const { rows: categoryRows } = await pool.query('SELECT id, key, title FROM categories ORDER BY sort_order');
  const withTitles = categoryRows.map((c) => ({ ...c, score: catScores[c.id] }))
    .filter((c) => c.score !== null && c.score !== undefined);
  const strengths = [...withTitles].sort((a, b) => b.score - a.score).slice(0, 3);
  const development = [...withTitles].sort((a, b) => a.score - b.score).slice(0, 3)
    .map((c) => ({ ...c, priority: engine.priorityFor(c.score), duration: engine.durationFor(engine.priorityFor(c.score)) }));

  const { rows: careerRows } = await pool.query(
    `SELECT role_title, primary_categories FROM career_mappings
     WHERE degree = $1 AND specialization = $2 ORDER BY sort_order`,
    [assessment.degree, assessment.specialization]
  );
  const careers = careerRows.map((c) => {
    const vals = c.primary_categories.map((id) => catScores[id]).filter((v) => v !== null && v !== undefined);
    const suitability = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
    return { role: c.role_title, suitability };
  }).sort((a, b) => b.suitability - a.suitability).slice(0, 5);

  return { assessment, catScores, overall, band, strengths, development, careers };
}

// POST /api/assessments/:id/report — generate (or regenerate) the report
router.post('/:id/report', authorize('trainer', 'admin'), async (req, res) => {
  const data = await buildReportData(req.params.id);
  if (!data) return res.status(404).json({ error: 'Assessment not found.' });

  const reportNumber = `RPT-${req.params.id.slice(0, 8).toUpperCase()}`;
  const { rows } = await pool.query(
    `INSERT INTO reports (assessment_id, report_number, overall_score, classification, indices_json, strengths_json, development_json, careers_json, training_json)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     ON CONFLICT (assessment_id) DO UPDATE SET
       overall_score = EXCLUDED.overall_score, classification = EXCLUDED.classification,
       indices_json = EXCLUDED.indices_json, strengths_json = EXCLUDED.strengths_json,
       development_json = EXCLUDED.development_json, careers_json = EXCLUDED.careers_json,
       training_json = EXCLUDED.training_json, generated_at = now()
     RETURNING *`,
    [
      req.params.id, reportNumber, data.overall, data.band.label,
      JSON.stringify(data.catScores), JSON.stringify(data.strengths),
      JSON.stringify(data.development), JSON.stringify(data.careers), JSON.stringify(data.development)
    ]
  );
  res.status(201).json(rows[0]);
});

// GET /api/assessments/:id/report — fetch the stored report
router.get('/:id/report', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM reports WHERE assessment_id = $1', [req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'Report not found. Generate it first.' });
  res.json(rows[0]);
});

// GET /api/assessments/:id/report/pdf — one-page PDF export
router.get('/:id/report/pdf', async (req, res) => {
  const data = await buildReportData(req.params.id);
  if (!data) return res.status(404).json({ error: 'Assessment not found.' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="report-${req.params.id}.pdf"`);

  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  doc.pipe(res);

  doc.fontSize(18).text('Synergy Squad — Placement Readiness Report', { align: 'left' });
  doc.moveDown(0.5);
  doc.fontSize(11).text(`Student: ${data.assessment.full_name}   Register No: ${data.assessment.register_no}`);
  doc.text(`College: ${data.assessment.college_id}   Degree: ${data.assessment.degree} — ${data.assessment.specialization}`);
  doc.moveDown();
  doc.fontSize(14).text(`Overall Employability Score: ${data.overall}/100 — ${data.band.label}`);
  doc.moveDown();
  doc.fontSize(12).text('Top Strengths:');
  data.strengths.forEach((s) => doc.fontSize(11).text(`  • ${s.title} — ${s.score}/100`));
  doc.moveDown(0.5);
  doc.fontSize(12).text('Development Areas:');
  data.development.forEach((d) => doc.fontSize(11).text(`  • ${d.title} — ${d.score}/100 (${d.priority} priority, ${d.duration})`));
  doc.moveDown(0.5);
  doc.fontSize(12).text('Recommended Career Paths:');
  data.careers.forEach((c) => doc.fontSize(11).text(`  • ${c.role} — suitability ${c.suitability}/100`));

  doc.end();
});

module.exports = router;
