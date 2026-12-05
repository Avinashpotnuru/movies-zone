import { NextResponse } from "next/server";
import { tmdbFetch } from "@/server/tmdb/client";
import {
  encrypt,
  requestCookieOptions,
  REQUEST_COOKIE,
  sanitizeReturnTo,
} from "@/server/auth/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// TMDB v3 request tokens are approved on the /authenticate/{token} page.
// (The /auth/access?request_token= form is for v4 JWT request tokens.)
const TMDB_AUTH_URL = "https://www.themoviedb.org/authenticate";

const redirectHome = (request, error) => {
  const url = new URL("/", request.url);
  if (error) url.searchParams.set("auth", error);
  return NextResponse.redirect(url);
};

export async function GET(request) {
  const returnTo = sanitizeReturnTo(
    request.nextUrl.searchParams.get("returnTo")
  );

  try {
    const data = await tmdbFetch("authentication/token/new", {
      method: "GET",
    });

    const requestToken = data?.request_token;

    if (!requestToken) {
      return redirectHome(request, "error");
    }

    const authUrl = new URL(
      `${TMDB_AUTH_URL}/${encodeURIComponent(requestToken)}`
    );
    authUrl.searchParams.set(
      "redirect_to",
      new URL("/api/auth/tmdb/callback", request.url).toString()
    );

    const response = NextResponse.redirect(authUrl);
    response.cookies.set(
      REQUEST_COOKIE,
      encrypt({ requestToken, returnTo, createdAt: Date.now() }),
      requestCookieOptions
    );

    return response;
  } catch {
    return redirectHome(request, "error");
  }
}
