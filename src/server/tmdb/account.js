import { getSession } from "@/server/auth/session";
import { tmdbFetch, TmdbError } from "./client";

export class AuthRequiredError extends Error {
  constructor(message = "Authentication required.") {
    super(message);
    this.name = "AuthRequiredError";
    this.status = 401;
  }
}

// Executes an account request with the signed-in user's TMDB session id.
// The account ID always comes from the encrypted session, never the client.
export const accountFetch = async (request, path, options = {}) => {
  const session = getSession(request);

  if (!session?.sessionId || !session?.accountId) {
    throw new AuthRequiredError();
  }

  const resolvedPath =
    typeof path === "function" ? path(session.accountId) : path;

  const baseQuery =
    options.query instanceof URLSearchParams
      ? Object.fromEntries(options.query.entries())
      : options.query || {};

  return tmdbFetch(resolvedPath, {
    ...options,
    // v3 user auth is passed as session_id; the app token stays in the header.
    query: { ...baseQuery, session_id: session.sessionId },
  });
};

export const jsonResponse = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });

export const errorResponse = (error) => {
  if (error instanceof AuthRequiredError) {
    return jsonResponse({ status_message: error.message }, 401);
  }

  if (error instanceof TmdbError) {
    const status =
      error.status >= 400 && error.status < 600 ? error.status : 502;
    return jsonResponse(
      {
        status_code: error.payload?.status_code ?? status,
        status_message: error.message,
      },
      status
    );
  }

  return jsonResponse(
    { status_message: "TMDB request could not be completed." },
    502
  );
};

export const readJson = async (request) => {
  try {
    return await request.json();
  } catch {
    return null;
  }
};

export const toPositiveInt = (value) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
};

export const toPage = (value) => {
  const number = Number.parseInt(value, 10);
  if (!Number.isFinite(number)) return 1;
  return Math.min(Math.max(number, 1), 500);
};

export const SORT_VALUES = new Set([
  "created_at.asc",
  "created_at.desc",
  "title.asc",
  "title.desc",
  "release_date.asc",
  "release_date.desc",
  "vote_average.asc",
  "vote_average.desc",
  "popularity.asc",
  "popularity.desc",
]);

export const toSort = (value, fallback = "created_at.desc") =>
  SORT_VALUES.has(value) ? value : fallback;

export const toMediaType = (value) => (value === "tv" ? "tv" : "movie");
