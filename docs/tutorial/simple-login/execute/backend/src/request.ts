/** The username and password of a valid `POST /api/login` body. */
export type LoginRequest = { readonly username: string; readonly password: string };

/**
 * The media type of a `Content-Type` header: the part before any parameter,
 * trimmed and in lower case, because HTTP media types are case-insensitive.
 */
export const mediaType = (contentType: string | undefined): string | undefined =>
  contentType?.split(";")[0]?.trim().toLowerCase();

const nonEmptyString = (value: unknown): value is string => typeof value === "string" && value !== "";

/**
 * Reads a `POST /api/login` request in the order of login-api@v1: the media
 * type must be `application/json`, the body a JSON object, and `username` and
 * `password` non-empty strings. Anything else is `undefined`, which the route
 * answers with 400 `VALIDATION_FAILED`. The values are kept exactly as sent
 * (G1). The parse error is discarded, never logged: V8's message quotes the
 * start of the body, which may hold a password (RFC §9).
 */
export function parseLogin(contentType: string | undefined, raw: string): LoginRequest | undefined {
  if (mediaType(contentType) !== "application/json") return undefined;
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return undefined;
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) return undefined;
  // Own properties only, so nothing is read from Object.prototype.
  const own = (key: string): unknown => (Object.hasOwn(body, key) ? (body as Record<string, unknown>)[key] : undefined);
  const username = own("username");
  const password = own("password");
  return nonEmptyString(username) && nonEmptyString(password) ? { username, password } : undefined;
}

const BEARER = "Bearer ";

/**
 * The session token of an `Authorization` header: whatever follows the exact
 * word `Bearer` and one space. Another scheme, another case or no header gives
 * `undefined`, which the route answers with 401 `UNAUTHORIZED`.
 */
export const bearerToken = (authorization: string | undefined): string | undefined =>
  authorization?.startsWith(BEARER) ? authorization.slice(BEARER.length) : undefined;
