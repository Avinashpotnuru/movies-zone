const firstHeaderValue = (value) =>
  typeof value === "string" ? value.split(",")[0].trim() : "";

const parseOrigin = (value) => {
  if (typeof value !== "string" || !value.trim()) return null;

  try {
    return new URL(value.trim()).origin;
  } catch {
    return null;
  }
};

// NEXT_PUBLIC_* values are inlined at build time, so the configured public
// origin stays available even when the serverless function receives a
// deploy-specific request URL.
export const getConfiguredOrigin = () =>
  parseOrigin(process.env.NEXT_PUBLIC_SITE_URL);

const getRequestOrigin = (request) => {
  const host = firstHeaderValue(
    request.headers.get("x-forwarded-host") || request.headers.get("host")
  );

  if (host && /^[A-Za-z0-9.-]+(?::\d+)?$/.test(host)) {
    const proto =
      firstHeaderValue(request.headers.get("x-forwarded-proto")) ||
      (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host) ? "http" : "https");
    const origin = parseOrigin(`${proto}://${host}`);
    if (origin) return origin;
  }

  return parseOrigin(request.nextUrl?.origin);
};

// Prefer the configured public origin so the login cookie, the TMDB callback,
// and post-login redirects all stay on one host.
export const getPublicOrigin = (request) =>
  getConfiguredOrigin() || getRequestOrigin(request) || request.nextUrl.origin;

export const toAbsoluteUrl = (request, path = "/") =>
  new URL(path, getPublicOrigin(request)).toString();
