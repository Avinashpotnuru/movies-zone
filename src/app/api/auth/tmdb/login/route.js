import { NextResponse } from "next/server";
import { tmdbFetch } from "@/server/tmdb/client";
import {
  encrypt,
  requestCookieOptions,
  REQUEST_COOKIE,
  sanitizeReturnTo,
} from "@/server/auth/session";
import { getConfiguredOrigin, getPublicOrigin } from "@/server/auth/origin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// TMDB v3 request tokens are approved on the /authenticate/{token} page.
// (The /auth/access?request_token= form is for v4 JWT request tokens.)
const TMDB_AUTH_URL = "https://www.themoviedb.org/authenticate";

const redirectHome = (request, error) => {
  const url = new URL("/", getPublicOrigin(request));
  if (error) url.searchParams.set("auth", error);
  return NextResponse.redirect(url);
};

export async function GET(request) {
  const returnTo = sanitizeReturnTo(
    request.nextUrl.searchParams.get("returnTo")
  );

  // Netlify can serve a function from a deploy-specific URL, while the login
  // cookie is scoped to the host the browser is actually on. Move the browser
  // to the configured public origin first so the cookie and TMDB callback
  // share the same host.
  const configuredOrigin = getConfiguredOrigin();

  if (
    configuredOrigin &&
    request.nextUrl.searchParams.get("canonical") !== "1" &&
    request.nextUrl.origin !== configuredOrigin
  ) {
    const target = new URL("/api/auth/tmdb/login", configuredOrigin);
    target.searchParams.set("returnTo", returnTo);
    target.searchParams.set("canonical", "1");
    return NextResponse.redirect(target);
  }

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
      new URL("/api/auth/tmdb/callback", getPublicOrigin(request)).toString()
    );

    const response = NextResponse.redirect(authUrl);
    response.cookies.set(
      REQUEST_COOKIE,
      encrypt({ requestToken, returnTo, createdAt: Date.now() }),
      requestCookieOptions
    );

    return response;
  } catch {
    if (!process.env.TMDB_SESSION_SECRET?.trim()) {
      console.error("[tmdb-auth] TMDB_SESSION_SECRET is not configured.");
    } else {
      console.error("[tmdb-auth] Could not start TMDB login.");
    }
    return redirectHome(request, "error");
  }
}
