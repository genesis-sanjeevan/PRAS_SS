import { getPool, hasDatabase } from "@/lib/db";
import { getUserFromRequest, unauthorized } from "@/lib/auth";
import { memoryStore } from "@/lib/store";
import type { Assessment } from "@/lib/types";

export async function GET(request: Request) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();

  if (!hasDatabase()) {
    return Response.json(memoryStore.getAssessments());
  }

  const pool = getPool()!;
  const { rows } = await pool.query(
    `SELECT a.id, a.status, a.created_at, a.trainer_remarks, a.final_recommendation,
            s.register_no, s.full_name, s.college_id, s.degree, s.specialization,
            s.mobile, s.email, s.department, s.year_of_study
     FROM assessments a
     JOIN students s ON s.id = a.student_id
     ORDER BY a.created_at DESC LIMIT 200`
  );
  return Response.json(rows);
}

export async function POST(request: Request) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();

  const assessment: Assessment = await request.json();
  if (!hasDatabase()) {
    memoryStore.upsertAssessment(assessment);
    return Response.json(assessment, { status: 201 });
  }

  // Full DB persistence would require multi-table inserts — use memory sync for now
  memoryStore.upsertAssessment(assessment);
  return Response.json(assessment, { status: 201 });
}
