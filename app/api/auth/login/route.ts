import bcrypt from "bcryptjs";
import { getPool, hasDatabase } from "@/lib/db";
import { signToken } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json();
  const { email, password } = body;

  if (!email || !password) {
    return Response.json({ error: "Email and password are required." }, { status: 400 });
  }

  if (!hasDatabase()) {
    // Demo mode — accept any credentials
    const token = signToken({
      id: "demo-user",
      role: "trainer",
      collegeId: null,
      email,
    });
    return Response.json({
      token,
      user: { id: "demo-user", fullName: "Demo Trainer", email, role: "trainer" },
    });
  }

  const pool = getPool()!;
  const { rows } = await pool.query(
    "SELECT id, full_name, email, password_hash, role, college_id, is_active FROM users WHERE email = $1",
    [email]
  );
  const user = rows[0];
  if (!user || !user.is_active) {
    return Response.json({ error: "Invalid credentials." }, { status: 401 });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return Response.json({ error: "Invalid credentials." }, { status: 401 });

  const token = signToken({
    id: user.id,
    role: user.role,
    collegeId: user.college_id,
    email: user.email,
  });

  return Response.json({
    token,
    user: {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
    },
  });
}
