import { NextResponse } from "next/server";
import { getSession, publicSession } from "@/server/auth/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  return NextResponse.json(publicSession(getSession(request)), {
    status: 200,
    headers: { "cache-control": "no-store" },
  });
}
