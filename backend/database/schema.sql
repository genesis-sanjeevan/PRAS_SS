-- =============================================================
-- Synergy Squad — Placement Readiness Assessment System
-- PostgreSQL schema (Module 5: Database Design)
-- =============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ---------- Organizations & users ----------
CREATE TABLE colleges (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(200) NOT NULL,
  city          VARCHAR(100),
  state         VARCHAR(100),
  logo_url      TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TYPE user_role AS ENUM ('admin', 'trainer', 'placement_officer', 'student');

CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  college_id    UUID REFERENCES colleges(id) ON DELETE SET NULL,
  full_name     VARCHAR(150) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          user_role NOT NULL DEFAULT 'trainer',
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- Students ----------
CREATE TABLE students (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  college_id            UUID NOT NULL REFERENCES colleges(id),
  register_no           VARCHAR(50) NOT NULL UNIQUE,
  full_name             VARCHAR(150) NOT NULL,
  gender                VARCHAR(30),
  date_of_birth         DATE,
  mobile                VARCHAR(10) NOT NULL CHECK (mobile ~ '^\d{10}$'),
  email                 VARCHAR(150) NOT NULL CHECK (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  degree                VARCHAR(50) NOT NULL,
  department            VARCHAR(100),
  specialization        VARCHAR(100),
  year_of_study         VARCHAR(30),
  cgpa_or_percentage    VARCHAR(20),
  has_backlogs          BOOLEAN NOT NULL DEFAULT false,
  backlog_count         INTEGER NOT NULL DEFAULT 0,
  preferred_industry    VARCHAR(120),
  preferred_role        VARCHAR(120),
  preferred_location     VARCHAR(120),
  higher_studies_planned BOOLEAN NOT NULL DEFAULT false,
  govt_job_prep          BOOLEAN NOT NULL DEFAULT false,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- Configurable questionnaire ----------
CREATE TABLE categories (
  id            SMALLINT PRIMARY KEY,
  key           VARCHAR(40) NOT NULL UNIQUE,
  title         VARCHAR(120) NOT NULL,
  objective     TEXT,
  sort_order    SMALLINT NOT NULL
);

CREATE TABLE questions (
  id            SERIAL PRIMARY KEY,
  category_id   SMALLINT NOT NULL REFERENCES categories(id),
  sort_order    SMALLINT NOT NULL,
  question_text TEXT NOT NULL,
  UNIQUE (category_id, sort_order)
);

-- Scoring-guide text per category, per score value (1-5); admin-editable.
CREATE TABLE scoring_guides (
  category_id   SMALLINT NOT NULL REFERENCES categories(id),
  score_value   SMALLINT NOT NULL CHECK (score_value BETWEEN 1 AND 5),
  description   TEXT NOT NULL,
  PRIMARY KEY (category_id, score_value)
);

-- Specialization → category weight multipliers, editable from Admin panel.
CREATE TABLE weight_profiles (
  id            SERIAL PRIMARY KEY,
  specialization VARCHAR(100) NOT NULL,
  category_id   SMALLINT NOT NULL REFERENCES categories(id),
  weight        NUMERIC(3,2) NOT NULL DEFAULT 1.0,
  UNIQUE (specialization, category_id)
);

-- Degree/specialization → recommended roles, editable from Admin panel.
CREATE TABLE career_mappings (
  id                SERIAL PRIMARY KEY,
  degree            VARCHAR(50) NOT NULL,
  specialization    VARCHAR(100) NOT NULL,
  role_title        VARCHAR(150) NOT NULL,
  primary_categories SMALLINT[] NOT NULL, -- category ids used to compute suitability
  sort_order        SMALLINT NOT NULL DEFAULT 0
);

-- ---------- Assessments ----------
CREATE TYPE assessment_status AS ENUM ('draft', 'submitted');

CREATE TABLE assessments (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id        UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  trainer_id        UUID NOT NULL REFERENCES users(id),
  status            assessment_status NOT NULL DEFAULT 'draft',
  trainer_remarks   VARCHAR(500),
  final_recommendation VARCHAR(80),
  overall_score     NUMERIC(5,2),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  submitted_at      TIMESTAMPTZ
);

-- One row per question response.
CREATE TABLE assessment_responses (
  id            SERIAL PRIMARY KEY,
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  question_id   INTEGER NOT NULL REFERENCES questions(id),
  score         SMALLINT NOT NULL CHECK (score BETWEEN 1 AND 5),
  UNIQUE (assessment_id, question_id)
);

-- One row per category, holding the trainer's free-text observation notes.
CREATE TABLE assessment_observations (
  id            SERIAL PRIMARY KEY,
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  category_id   SMALLINT NOT NULL REFERENCES categories(id),
  notes         TEXT,
  UNIQUE (assessment_id, category_id)
);

-- Grooming / eye contact / body language etc. (overall interviewer ratings).
CREATE TABLE assessment_overall_ratings (
  id            SERIAL PRIMARY KEY,
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  trait         VARCHAR(60) NOT NULL,
  score         SMALLINT NOT NULL CHECK (score BETWEEN 1 AND 5),
  UNIQUE (assessment_id, trait)
);

-- ---------- Generated reports ----------
CREATE TABLE reports (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assessment_id     UUID NOT NULL UNIQUE REFERENCES assessments(id) ON DELETE CASCADE,
  report_number     VARCHAR(30) NOT NULL UNIQUE,
  overall_score     NUMERIC(5,2) NOT NULL,
  classification    VARCHAR(80) NOT NULL,
  indices_json      JSONB NOT NULL,       -- career clarity, leadership, etc.
  strengths_json    JSONB NOT NULL,
  development_json  JSONB NOT NULL,
  careers_json      JSONB NOT NULL,
  training_json     JSONB NOT NULL,
  pdf_url           TEXT,
  generated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_assessments_student ON assessments(student_id);
CREATE INDEX idx_assessments_trainer ON assessments(trainer_id);
CREATE INDEX idx_students_college ON students(college_id);
CREATE INDEX idx_reports_assessment ON reports(assessment_id);
