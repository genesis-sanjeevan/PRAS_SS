const express = require('express');
const pool = require('../db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// POST /api/assessments — start a new assessment for a student (Module 2)
router.post('/', authorize('trainer'), async (req, res) => {
  const { studentId } = req.body;
  const { rows } = await pool.query(
    `INSERT INTO assessments (student_id, trainer_id, status) VALUES ($1,$2,'draft') RETURNING *`,
    [studentId, req.user.id]
  );
  res.status(201).json(rows[0]);
});

// PUT /api/assessments/:id/responses — upsert one category's 5 question scores + notes
router.put('/:id/responses', authorize('trainer'), async (req, res) => {
  const { categoryId, scores, observationNotes } = req.body; // scores: [q1..q5] each 1-5
  if (!Array.isArray(scores) || scores.length !== 5 || scores.some((s) => s < 1 || s > 5)) {
    return res.status(400).json({ error: 'Exactly 5 scores between 1 and 5 are required.' });
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: qs } = await client.query(
      'SELECT id, sort_order FROM questions WHERE category_id = $1 ORDER BY sort_order',
      [categoryId]
    );
    for (let i = 0; i < qs.length; i++) {
      await client.query(
        `INSERT INTO assessment_responses (assessment_id, question_id, score)
         VALUES ($1,$2,$3)
         ON CONFLICT (assessment_id, question_id) DO UPDATE SET score = EXCLUDED.score`,
        [req.params.id, qs[i].id, scores[i]]
      );
    }
    await client.query(
      `INSERT INTO assessment_observations (assessment_id, category_id, notes)
       VALUES ($1,$2,$3)
       ON CONFLICT (assessment_id, category_id) DO UPDATE SET notes = EXCLUDED.notes`,
      [req.params.id, categoryId, observationNotes || '']
    );
    await client.query('COMMIT');
    res.json({ ok: true });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: 'Could not save responses.' });
  } finally {
    client.release();
  }
});

// PUT /api/assessments/:id/overall-ratings — grooming, eye contact, etc.
router.put('/:id/overall-ratings', authorize('trainer'), async (req, res) => {
  const ratings = req.body.ratings; // { trait: score }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const [trait, score] of Object.entries(ratings)) {
      await client.query(
        `INSERT INTO assessment_overall_ratings (assessment_id, trait, score)
         VALUES ($1,$2,$3)
         ON CONFLICT (assessment_id, trait) DO UPDATE SET score = EXCLUDED.score`,
        [req.params.id, trait, score]
      );
    }
    await client.query('COMMIT');
    res.json({ ok: true });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: 'Could not save overall ratings.' });
  } finally {
    client.release();
  }
});

// POST /api/assessments/:id/submit — business rule: all 10 categories must be scored.
router.post('/:id/submit', authorize('trainer'), async (req, res) => {
  const { rows: catCount } = await pool.query('SELECT COUNT(*)::int AS n FROM categories');
  const { rows: answered } = await pool.query(
    `SELECT COUNT(DISTINCT q.category_id)::int AS n
     FROM assessment_responses r JOIN questions q ON q.id = r.question_id
     WHERE r.assessment_id = $1`,
    [req.params.id]
  );
  if (answered[0].n < catCount[0].n) {
    return res.status(400).json({ error: 'All 10 categories must be scored before submission.' });
  }
  const { trainerRemarks, finalRecommendation } = req.body;
  const { rows } = await pool.query(
    `UPDATE assessments SET status='submitted', trainer_remarks=$1, final_recommendation=$2, submitted_at=now()
     WHERE id = $3 RETURNING *`,
    [trainerRemarks, finalRecommendation, req.params.id]
  );
  res.json(rows[0]);
});

module.exports = router;
