import { getUserFromRequest, unauthorized } from "@/lib/auth";
import { memoryStore } from "@/lib/store";
import { WEIGHT_PROFILES } from "@/lib/data";

export async function GET() {
  return Response.json(memoryStore.getWeightProfiles());
}

export async function PUT(request: Request) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();
  const profiles = await request.json();
  memoryStore.setWeightProfiles(profiles);
  return Response.json({ ok: true });
}

export async function POST() {
  return Response.json(WEIGHT_PROFILES);
}
