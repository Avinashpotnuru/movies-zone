import { getSession, publicSession } from "@/server/auth/session";
import { jsonResponse } from "@/server/tmdb/account";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const session = getSession(request);

  if (!session) {
    return jsonResponse(publicSession(null), 401);
  }

  return jsonResponse({
    ...publicSession(session),
    language: session.language ?? null,
    country: session.country ?? null,
  });
}
