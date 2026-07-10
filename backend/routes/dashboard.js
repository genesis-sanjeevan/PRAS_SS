const express = require('express');
const pool = require('../db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// GET /api/dashboard/summary — counts by classification band, average score, at-risk list
router.get('/summary', authorize('placement_officer', 'admin', 'trainer'), async (req, res) => {
  const { rows: totals } = await pool.query(
    `SELECT COUNT(*)::int AS total_assessments,
            ROUND(AVG(overall_score),1) AS average_score
     FROM reports`
  );
  const { rows: byBand } = await pool.query(
    `SELECT classification, COUNT(*)::int AS n FROM reports GROUP BY classification`
  );
  const { rows: atRisk } = await pool.query(
    `SELECT r.report_number, s.full_name, s.register_no, r.overall_score
     FROM reports r JOIN assessments a ON a.id = r.assessment_id JOIN students s ON s.id = a.student_id
     WHERE r.overall_score < 60 ORDER BY r.overall_score ASC LIMIT 25`
  );
  res.json({ ...totals[0], byBand, atRisk });
});

module.exports = router;
