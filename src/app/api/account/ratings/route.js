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

const isValidRating = (value) => {
  const rating = Number(value);
  return (
    Number.isFinite(rating) &&
    rating >= 0.5 &&
    rating <= 10 &&
    Math.round(rating * 2) === rating * 2
  );
};

export async function GET(request) {
  const params = request.nextUrl.searchParams;
  const mediaType = toMediaType(params.get("type") || params.get("media_type"));

  try {
    const data = await accountFetch(
      request,
      (accountId) => `account/${accountId}/rated/${mediaType === "tv" ? "tv" : "movies"}`,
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

  if (!mediaId || !isValidRating(body?.value)) {
    return jsonResponse({ status_message: "Invalid rating request." }, 400);
  }

  const mediaType = toMediaType(body?.media_type);

  try {
    const data = await accountFetch(
      request,
      `${mediaType}/${mediaId}/rating`,
      {
        method: "POST",
        body: { value: Number(body.value) },
      }
    );

    return jsonResponse(data);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request) {
  const body = await readJson(request);
  const mediaId = toPositiveInt(body?.media_id);

  if (!mediaId) {
    return jsonResponse({ status_message: "Invalid rating request." }, 400);
  }

  const mediaType = toMediaType(body?.media_type);

  try {
    const data = await accountFetch(
      request,
      `${mediaType}/${mediaId}/rating`,
      {
        method: "DELETE",
        body: {},
      }
    );

    return jsonResponse(data);
  } catch (error) {
    return errorResponse(error);
  }
}
