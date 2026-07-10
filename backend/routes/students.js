const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

const studentValidators = [
  body('registerNo').isString().trim().notEmpty().withMessage('Register number is required.'),
  body('fullName').isString().trim().notEmpty().withMessage('Full name is required.'),
  body('mobile').matches(/^\d{10}$/).withMessage('Mobile number must be exactly 10 digits.'),
  body('email').isEmail().withMessage('Enter a valid email address.'),
  body('degree').isString().trim().notEmpty().withMessage('Degree is required.'),
  body('specialization').isString().trim().notEmpty().withMessage('Specialization is required.')
];

// POST /api/students — create a new student record (Module 1)
router.post('/', authorize('trainer', 'admin'), studentValidators, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const s = req.body;
  const dup = await pool.query('SELECT id FROM students WHERE register_no = $1', [s.registerNo]);
  if (dup.rows.length) return res.status(409).json({ error: 'This register number is already in use.' });

  const { rows } = await pool.query(
    `INSERT INTO students
      (college_id, register_no, full_name, gender, date_of_birth, mobile, email, degree, department,
       specialization, year_of_study, cgpa_or_percentage, has_backlogs, backlog_count,
       preferred_industry, preferred_role, preferred_location, higher_studies_planned, govt_job_prep)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
     RETURNING *`,
    [
      req.user.collegeId, s.registerNo, s.fullName, s.gender, s.dob, s.mobile, s.email, s.degree,
      s.department, s.specialization, s.yearOfStudy, s.cgpa, s.hasBacklogs === 'Yes', s.backlogCount || 0,
      s.preferredIndustry, s.preferredRole, s.preferredLocation, s.higherStudiesPlanned === 'Yes',
      s.govtJobPrep === 'Yes'
    ]
  );
  res.status(201).json(rows[0]);
});

// GET /api/students/:id
router.get('/:id', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM students WHERE id = $1', [req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: 'Student not found.' });
  res.json(rows[0]);
});

// GET /api/students?college=&degree=&q=  — search/filter (placement officer views)
router.get('/', async (req, res) => {
  const { college, degree, q } = req.query;
  const clauses = [];
  const params = [];
  if (college) { params.push(college); clauses.push(`college_id = $${params.length}`); }
  if (degree) { params.push(degree); clauses.push(`degree = $${params.length}`); }
  if (q) { params.push(`%${q}%`); clauses.push(`(full_name ILIKE $${params.length} OR register_no ILIKE $${params.length})`); }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const { rows } = await pool.query(`SELECT * FROM students ${where} ORDER BY created_at DESC LIMIT 200`, params);
  res.json(rows);
});

module.exports = router;
