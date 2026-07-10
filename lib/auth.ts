import jwt, { type SignOptions } from "jsonwebtoken";
import type { JwtPayload, UserRole } from "./types";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production";

export function signToken(payload: JwtPayload) {
  const options: SignOptions = {
    expiresIn: (process.env.JWT_EXPIRES_IN || "8h") as SignOptions["expiresIn"],
  };
  return jwt.sign(payload, JWT_SECRET, options);
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch {
    return null;
  }
}

export function getBearerToken(request: Request): string | null {
  const header = request.headers.get("authorization") || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
}

export function getUserFromRequest(request: Request): JwtPayload | null {
  const token = getBearerToken(request);
  if (!token) return null;
  return verifyToken(token);
}

export function unauthorized(message = "Missing bearer token.") {
  return Response.json({ error: message }, { status: 401 });
}

export function forbidden(message = "You do not have permission to perform this action.") {
  return Response.json({ error: message }, { status: 403 });
}

export function requireAuth(request: Request): JwtPayload | Response {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();
  return user;
}

export function requireRole(user: JwtPayload, ...roles: UserRole[]): Response | null {
  if (!roles.includes(user.role)) return forbidden();
  return null;
}

export function isResponse(value: unknown): value is Response {
  return value instanceof Response;
}
