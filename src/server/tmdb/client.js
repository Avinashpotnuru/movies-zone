const DEFAULT_BASE_URL = "https://api.themoviedb.org/3";

const trim = (value) => (typeof value === "string" ? value.trim() : "");

export const getTmdbBaseUrl = () =>
  (
    trim(process.env.TMDB_API_BASE_URL) ||
    trim(process.env.NEXT_PUBLIC_BACKEND_BASEURL) ||
    DEFAULT_BASE_URL
  ).replace(/\/+$/, "");

export const getTmdbAccessToken = () =>
  trim(process.env.TMDB_ACCESS_TOKEN) ||
  // Temporary migration fallback: the existing value is only read on the
  // server. Remove this fallback once TMDB_ACCESS_TOKEN is configured.
  trim(process.env.NEXT_PUBLIC_BACKEND_BASEURL_API_KEY);

export const getTmdbApiKey = () => trim(process.env.TMDB_API_KEY);

export class TmdbError extends Error {
  constructor(message, status = 502, payload = null) {
    super(message);
    this.name = "TmdbError";
    this.status = status;
    this.payload = payload;
  }
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const buildUrl = (path, query) => {
  const cleanPath = String(path || "").replace(/^\/+/, "");

  if (
    !cleanPath ||
    !cleanPath.split("/").every((segment) => /^[A-Za-z0-9._-]+$/.test(segment))
  ) {
    throw new TmdbError("Invalid TMDB path.", 400);
  }

  const url = new URL(`${getTmdbBaseUrl()}/${cleanPath}`);

  if (query) {
    const params =
      query instanceof URLSearchParams ? query : new URLSearchParams(query);

    params.forEach((value, key) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.append(key, String(value));
      }
    });
  }

  return url;
};

const parseBody = (text) => {
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

export const tmdbFetch = async (
  path,
  {
    method = "GET",
    query,
    body,
    token,
    retries = 2,
    cache = "no-store",
  } = {}
) => {
  const accessToken = trim(token) || getTmdbAccessToken();
  const apiKey = getTmdbApiKey();

  if (!accessToken && !apiKey) {
    throw new TmdbError("TMDB credentials are not configured.", 500);
  }

  const url = buildUrl(path, query);

  if (!accessToken && apiKey) {
    url.searchParams.set("api_key", apiKey);
  }

  const headers = {
    accept: "application/json",
  };

  if (accessToken) {
    headers.authorization = `Bearer ${accessToken}`;
  }

  if (body !== undefined) {
    headers["content-type"] = "application/json";
  }

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url.toString(), {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        cache,
      });

      const payload = parseBody(await response.text());

      if (!response.ok) {
        const error = new TmdbError(
          payload?.status_message || `TMDB request failed (${response.status}).`,
          response.status,
          payload
        );

        if (
          attempt < retries &&
          (response.status === 429 || response.status >= 500)
        ) {
          await wait(150 * (attempt + 1));
          continue;
        }

        throw error;
      }

      return payload;
    } catch (error) {
      if (error instanceof TmdbError) throw error;

      if (attempt < retries) {
        await wait(150 * (attempt + 1));
        continue;
      }

      throw new TmdbError("TMDB request could not be completed.", 502);
    }
  }

  throw new TmdbError("TMDB request could not be completed.", 502);
};
