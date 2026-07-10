"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { DEGREE_SPECIALIZATIONS } from "@/lib/data";
import type { Student } from "@/lib/types";

function validateStudent(s: Student, assessments: { id: string; student: Student }[], draftId: string) {
  const errors: Record<string, string> = {};
  if (!s.registerNo.trim()) errors.registerNo = "Register number is required.";
  else if (
    assessments.some((a) => a.student.registerNo === s.registerNo && a.id !== draftId)
  )
    errors.registerNo = "This register number is already in use.";
  if (!s.fullName.trim()) errors.fullName = "Full name is required.";
  if (!s.gender) errors.gender = "Please select a gender.";
  if (!s.dob) errors.dob = "Date of birth is required.";
  if (!/^\d{10}$/.test(s.mobile)) errors.mobile = "Mobile number must be exactly 10 digits.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email)) errors.email = "Enter a valid email address.";
  if (!s.college.trim()) errors.college = "College name is required.";
  if (!s.degree) errors.degree = "Please select a degree.";
  if (!s.department.trim()) errors.department = "Department is required.";
  if (!s.yearOfStudy) errors.yearOfStudy = "Please select the year of study.";
  if (!s.cgpa.toString().trim()) errors.cgpa = "CGPA / percentage is required.";
  if (!s.specialization) errors.specialization = "Please select a specialization.";
  if (s.hasBacklogs === "Yes" && (!s.backlogCount || Number(s.backlogCount) < 1))
    errors.backlogCount = "Enter the number of backlogs.";
  return errors;
}

export default function RegisterPage() {
  const { draft, setDraft, upsertDraft, assessments } = useApp();
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errBanner, setErrBanner] = useState("");

  const s = draft.student;

  const updateStudent = (field: keyof Student, value: string) => {
    const next = { ...s, [field]: value };
    if (field === "degree") next.specialization = "";
    setDraft({ ...draft, student: next });
  };

  const updateTrainer = (value: string) => setDraft({ ...draft, trainerName: value });

  const handleStart = () => {
    const errs = validateStudent(s, assessments, draft.id);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setErrBanner(
        "Please resolve the highlighted fields before starting the assessment: " +
          Object.values(errs).join(" ")
      );
      return;
    }
    setDraft({ ...draft, status: "draft" });
    upsertDraft();
    router.push("/assessment");
  };

  return (
    <div className="container narrow">
      <h1 className="page-title">Create New Student Assessment</h1>
      <p className="page-sub">
        Capture student details before starting the structured interview. Fields marked{" "}
        <span className="req">*</span> are mandatory.
      </p>

      {errBanner && (
        <div className="section-note" style={{ color: "var(--risk)", borderColor: "var(--risk)" }}>
          {errBanner}
        </div>
      )}

      <div className="card">
        <h2>Personal Information</h2>
        <p className="card-sub">
          Student ID: <span className="badge-outline">{s.studentId}</span> (auto-generated)
        </p>
        <div className="grid">
          <Field label="Register Number" required error={errors.registerNo}>
            <input
              className={errors.registerNo ? "invalid" : ""}
              value={s.registerNo}
              onChange={(e) => updateStudent("registerNo", e.target.value)}
            />
          </Field>
          <Field label="Full Name" required error={errors.fullName}>
            <input
              className={errors.fullName ? "invalid" : ""}
              value={s.fullName}
              onChange={(e) => updateStudent("fullName", e.target.value)}
            />
          </Field>
          <Field label="Gender" required error={errors.gender}>
            <select
              className={errors.gender ? "invalid" : ""}
              value={s.gender}
              onChange={(e) => updateStudent("gender", e.target.value)}
            >
              <option value="">Select…</option>
              {["Male", "Female", "Other", "Prefer not to say"].map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date of Birth" required error={errors.dob}>
            <input
              type="date"
              className={errors.dob ? "invalid" : ""}
              value={s.dob}
              onChange={(e) => updateStudent("dob", e.target.value)}
            />
          </Field>
          <Field label="Mobile Number" required error={errors.mobile} help="10-digit number">
            <input
              className={errors.mobile ? "invalid" : ""}
              value={s.mobile}
              onChange={(e) => updateStudent("mobile", e.target.value)}
            />
          </Field>
          <Field label="Email" required error={errors.email}>
            <input
              type="email"
              className={errors.email ? "invalid" : ""}
              value={s.email}
              onChange={(e) => updateStudent("email", e.target.value)}
            />
          </Field>
        </div>

        <h2 style={{ marginTop: 24 }}>Educational Information</h2>
        <div className="grid">
          <Field label="College Name" required error={errors.college}>
            <input
              className={errors.college ? "invalid" : ""}
              value={s.college}
              onChange={(e) => updateStudent("college", e.target.value)}
            />
          </Field>
          <Field label="Degree" required error={errors.degree}>
            <select
              className={errors.degree ? "invalid" : ""}
              value={s.degree}
              onChange={(e) => updateStudent("degree", e.target.value)}
            >
              <option value="">Select…</option>
              {Object.keys(DEGREE_SPECIALIZATIONS).map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Department" required error={errors.department}>
            <input
              className={errors.department ? "invalid" : ""}
              value={s.department}
              onChange={(e) => updateStudent("department", e.target.value)}
            />
          </Field>
          <Field label="Year of Study" required error={errors.yearOfStudy}>
            <select
              className={errors.yearOfStudy ? "invalid" : ""}
              value={s.yearOfStudy}
              onChange={(e) => updateStudent("yearOfStudy", e.target.value)}
            >
              <option value="">Select…</option>
              {["1st Year", "2nd Year", "3rd Year", "4th Year", "Final Year"].map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </Field>
          <Field label="CGPA / Percentage" required error={errors.cgpa}>
            <input
              className={errors.cgpa ? "invalid" : ""}
              value={s.cgpa}
              onChange={(e) => updateStudent("cgpa", e.target.value)}
            />
          </Field>
          <Field label="Specialization" required error={errors.specialization}>
            <select
              className={errors.specialization ? "invalid" : ""}
              value={s.specialization}
              onChange={(e) => updateStudent("specialization", e.target.value)}
            >
              <option value="">Select…</option>
              {(DEGREE_SPECIALIZATIONS[s.degree] || ["Select degree first"]).map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Current Backlogs?">
            <select value={s.hasBacklogs} onChange={(e) => updateStudent("hasBacklogs", e.target.value)}>
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </Field>
          {s.hasBacklogs === "Yes" && (
            <Field label="Number of Backlogs" required error={errors.backlogCount}>
              <input
                type="number"
                min={0}
                className={errors.backlogCount ? "invalid" : ""}
                value={s.backlogCount}
                onChange={(e) => updateStudent("backlogCount", e.target.value)}
              />
            </Field>
          )}
        </div>

        <h2 style={{ marginTop: 24 }}>Career Preferences</h2>
        <div className="grid">
          <Field label="Preferred Industry">
            <input value={s.preferredIndustry} onChange={(e) => updateStudent("preferredIndustry", e.target.value)} />
          </Field>
          <Field label="Preferred Job Role">
            <input value={s.preferredRole} onChange={(e) => updateStudent("preferredRole", e.target.value)} />
          </Field>
          <Field label="Preferred Work Location">
            <input value={s.preferredLocation} onChange={(e) => updateStudent("preferredLocation", e.target.value)} />
          </Field>
          <Field label="Higher Studies Planned?">
            <select value={s.higherStudiesPlanned} onChange={(e) => updateStudent("higherStudiesPlanned", e.target.value)}>
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </Field>
          <Field label="Government Job Preparation?">
            <select value={s.govtJobPrep} onChange={(e) => updateStudent("govtJobPrep", e.target.value)}>
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </Field>
        </div>

        <h2 style={{ marginTop: 24 }}>Assessment Conducted By</h2>
        <div className="grid">
          <Field label="Trainer / Interviewer Name">
            <input value={draft.trainerName} onChange={(e) => updateTrainer(e.target.value)} />
          </Field>
        </div>
      </div>

      <div className="btn-row no-print">
        <button className="btn btn-outline" onClick={() => router.push("/")}>
          Cancel
        </button>
        <div className="right">
          <button
            className="btn btn-outline"
            onClick={() => {
              upsertDraft();
              alert("Draft saved.");
            }}
          >
            Save Draft
          </button>
          <button className="btn btn-primary" onClick={handleStart}>
            Start Assessment →
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  required,
  error,
  help,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  help?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="field">
      <label>
        {label} {required && <span className="req">*</span>}
      </label>
      {children}
      {help ? <span className="helptext">{help}</span> : <span className="err">{error || ""}</span>}
    </div>
  );
}
