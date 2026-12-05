import { NextResponse } from "next/server";
import {
  REQUEST_COOKIE,
  requestCookieOptions,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/server/auth/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const response = NextResponse.json(
    { authenticated: false },
    { status: 200, headers: { "cache-control": "no-store" } }
  );

  const expired = { maxAge: 0 };
  response.cookies.set(SESSION_COOKIE, "", {
    ...sessionCookieOptions,
    ...expired,
  });
  response.cookies.set(REQUEST_COOKIE, "", {
    ...requestCookieOptions,
    ...expired,
  });

  return response;
}
