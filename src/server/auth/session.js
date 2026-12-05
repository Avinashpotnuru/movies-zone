import crypto from "crypto";

export const SESSION_COOKIE = "mz_tmdb_session";
export const REQUEST_COOKIE = "mz_tmdb_request";

const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const REQUEST_MAX_AGE = 60 * 10; // 10 minutes

const isProd = () => process.env.NODE_ENV === "production";

const getSecret = () => {
  const secret = process.env.TMDB_SESSION_SECRET?.trim();

  if (!secret) {
    throw new Error("TMDB_SESSION_SECRET is not configured.");
  }

  return secret;
};

// The secret can be any length; SHA-256 derives a stable 32-byte AES key.
const getKey = () => crypto.createHash("sha256").update(getSecret()).digest();

export const sessionCookieOptions = {
  httpOnly: true,
  secure: isProd(),
  sameSite: "lax",
  path: "/",
  maxAge: SESSION_MAX_AGE,
};

export const requestCookieOptions = {
  httpOnly: true,
  secure: isProd(),
  sameSite: "lax",
  path: "/api/auth/tmdb",
  maxAge: REQUEST_MAX_AGE,
};

export const encrypt = (payload) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getKey(), iv);
  const data = Buffer.concat([
    cipher.update(JSON.stringify(payload), "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return Buffer.concat([iv, tag, data]).toString("base64url");
};

export const decrypt = (value) => {
  if (!value) return null;

  try {
    const raw = Buffer.from(value, "base64url");

    if (raw.length <= 28) return null;

    const iv = raw.subarray(0, 12);
    const tag = raw.subarray(12, 28);
    const data = raw.subarray(28);

    const decipher = crypto.createDecipheriv("aes-256-gcm", getKey(), iv);
    decipher.setAuthTag(tag);

    const json = Buffer.concat([
      decipher.update(data),
      decipher.final(),
    ]).toString("utf8");

    return JSON.parse(json);
  } catch {
    return null;
  }
};

const readCookie = (request, name) => request.cookies.get(name)?.value;

// Returns the stored user session, or null when missing/invalid.
export const getSession = (request) => {
  const session = decrypt(readCookie(request, SESSION_COOKIE));

  if (!session?.sessionId || !session?.accountId) return null;

  return session;
};

// Public shape: never includes the TMDB access token.
export const publicSession = (session) => {
  if (!session) return { authenticated: false };

  return {
    authenticated: true,
    account: {
      id: session.accountId,
      username: session.username ?? null,
      name: session.name ?? null,
      avatar: session.avatar ?? null,
    },
  };
};

export const getRequestState = (request) => {
  const state = decrypt(readCookie(request, REQUEST_COOKIE));

  if (!state?.requestToken) return null;

  return state;
};

// Only same-origin relative paths are allowed as post-login destinations.
export const sanitizeReturnTo = (value) => {
  if (typeof value !== "string") return "/";

  const target = value.trim();

  if (!target.startsWith("/") || target.startsWith("//")) return "/";
  if (target.includes("\\") || target.includes("\n") || target.includes("\r")) {
    return "/";
  }

  return target;
};
