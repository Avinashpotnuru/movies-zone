import { tmdbFetch, TmdbError } from "@/server/tmdb/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Read-only TMDB endpoints that are safe to expose without a user session.
const PUBLIC_READ_PATTERNS = [
  /^movie\/[A-Za-z0-9_-]+$/,
  /^movie\/[A-Za-z0-9_-]+\/(images|videos|credits|similar|recommendations|reviews|release_dates)$/,
  /^tv\/[A-Za-z0-9_-]+$/,
  /^tv\/[A-Za-z0-9_-]+\/(images|videos|credits|similar|recommendations|reviews|content_ratings)$/,
  /^person\/[A-Za-z0-9_-]+$/,
  /^person\/[A-Za-z0-9_-]+\/(movie_credits|tv_credits|combined_credits|images|external_ids)$/,
  /^discover\/(movie|tv)$/,
  /^search\/(movie|tv|multi|person|company|collection)$/,
  /^genre\/(movie|tv)\/list$/,
  /^trending\/(movie|tv|person|all)\/[A-Za-z0-9_-]+$/,
  /^configuration$/,
];

const toPath = (segments) => (segments || []).join("/");

const isPublicReadPath = (path) =>
  PUBLIC_READ_PATTERNS.some((pattern) => pattern.test(path));

const json = (body, status) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

const errorResponse = (error) => {
  if (error instanceof TmdbError) {
    return json(
      {
        status_code: error.payload?.status_code ?? error.status,
        status_message: error.message,
      },
      error.status >= 400 && error.status < 600 ? error.status : 502
    );
  }

  return json(
    { status_code: 502, status_message: "TMDB request could not be completed." },
    502
  );
};

const forwardedQuery = (request) => {
  const params = new URLSearchParams(request.nextUrl.searchParams);
  // Never let callers override server-side credentials.
  params.delete("api_key");
  params.delete("access_token");
  return params;
};

export async function GET(request, { params }) {
  const path = toPath(params?.path);

  if (!isPublicReadPath(path)) {
    return json({ status_code: 404, status_message: "Not found." }, 404);
  }

  try {
    const payload = await tmdbFetch(path, { query: forwardedQuery(request) });
    return json(payload, 200);
  } catch (error) {
    return errorResponse(error);
  }
}
