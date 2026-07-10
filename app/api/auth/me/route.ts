import { getPool, hasDatabase } from "@/lib/db";
import { getUserFromRequest, unauthorized } from "@/lib/auth";

export async function GET(request: Request) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();

  if (!hasDatabase()) {
    return Response.json({
      id: user.id,
      full_name: "Demo Trainer",
      email: user.email,
      role: user.role,
      college_id: null,
    });
  }

  const pool = getPool()!;
  const { rows } = await pool.query(
    "SELECT id, full_name, email, role, college_id FROM users WHERE id = $1",
    [user.id]
  );
  if (!rows[0]) return Response.json({ error: "User not found." }, { status: 404 });
  return Response.json(rows[0]);
}
