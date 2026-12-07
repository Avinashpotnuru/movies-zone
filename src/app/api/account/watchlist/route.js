import {
  accountFetch,
  errorResponse,
  jsonResponse,
  readJson,
  toMediaType,
  toPage,
  toPositiveInt,
  toSort,
} from "@/server/tmdb/account";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const params = request.nextUrl.searchParams;
  const mediaType = toMediaType(params.get("type") || params.get("media_type"));

  try {
    const data = await accountFetch(
      request,
      (accountId) => `account/${accountId}/watchlist/${mediaType === "tv" ? "tv" : "movies"}`,
      {
        query: {
          page: toPage(params.get("page")),
          sort_by: toSort(params.get("sort_by")),
          language: "en-US",
        },
      }
    );

    return jsonResponse(data);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request) {
  const body = await readJson(request);
  const mediaId = toPositiveInt(body?.media_id);

  if (!mediaId || typeof body?.watchlist !== "boolean") {
    return jsonResponse({ status_message: "Invalid watchlist request." }, 400);
  }

  try {
    const data = await accountFetch(
      request,
      (accountId) => `account/${accountId}/watchlist`,
      {
        method: "POST",
        body: {
          media_type: toMediaType(body?.media_type),
          media_id: mediaId,
          watchlist: body.watchlist,
        },
      }
    );

    return jsonResponse(data);
  } catch (error) {
    return errorResponse(error);
  }
}
