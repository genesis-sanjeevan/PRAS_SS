import { getUserFromRequest, unauthorized } from "@/lib/auth";
import { memoryStore } from "@/lib/store";

export async function GET(request: Request) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();
  return Response.json(memoryStore.getDashboardSummary());
}
