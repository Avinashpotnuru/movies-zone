import { NextResponse } from "next/server";
import { tmdbFetch } from "@/server/tmdb/client";
import {
  encrypt,
  getRequestState,
  requestCookieOptions,
  REQUEST_COOKIE,
  SESSION_COOKIE,
  sessionCookieOptions,
  sanitizeReturnTo,
} from "@/server/auth/session";
import { getPublicOrigin } from "@/server/auth/origin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const errorRedirect = (request, returnTo) => {
  const target = new URL(sanitizeReturnTo(returnTo), getPublicOrigin(request));
  target.searchParams.set("auth", "error");
  const response = NextResponse.redirect(target);
  response.cookies.set(REQUEST_COOKIE, "", {
    ...requestCookieOptions,
    maxAge: 0,
  });
  return response;
};

export async function GET(request) {
  const requestToken = request.nextUrl.searchParams.get("request_token");
  const state = getRequestState(request);

  // The cookie proves this callback belongs to a login started by this browser.
  if (!requestToken || !state || state.requestToken !== requestToken) {
    return errorRedirect(request, state?.returnTo);
  }

  try {
    // Exchange the approved request token for a v3 session id.
    const access = await tmdbFetch("authentication/session/new", {
      method: "POST",
      body: { request_token: requestToken },
    });

    const sessionId = access?.session_id;

    if (!sessionId) {
      return errorRedirect(request, state.returnTo);
    }

    // Derive the account from TMDB. Never trust a client-supplied user ID.
    const account = await tmdbFetch("account", {
      query: { session_id: sessionId },
    });

    if (!account?.id) {
      return errorRedirect(request, state.returnTo);
    }

    const session = {
      sessionId,
      accountId: account.id,
      username: account.username ?? null,
      name: account.name ?? null,
      avatar: account.avatar?.tmdb?.avatar_path ?? null,
      language: account.iso_639_1 ?? null,
      country: account.iso_3166_1 ?? null,
      createdAt: Date.now(),
    };

    const response = NextResponse.redirect(
      new URL(sanitizeReturnTo(state.returnTo), getPublicOrigin(request))
    );
    response.cookies.set(SESSION_COOKIE, encrypt(session), sessionCookieOptions);
    response.cookies.set(REQUEST_COOKIE, "", {
      ...requestCookieOptions,
      maxAge: 0,
    });

    return response;
  } catch {
    console.error("[tmdb-auth] Could not complete TMDB login.");
    return errorRedirect(request, state.returnTo);
  }
}
