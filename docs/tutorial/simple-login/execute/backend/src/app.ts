import { fastify, type FastifyInstance, type FastifyReply } from "fastify";
import { createCredentialCheck } from "./credentials.ts";
import { demoAccounts, profileOf } from "./accounts.ts";
import type { Clock, RandomSource } from "./ports.ts";
import { bearerToken, parseLogin } from "./request.ts";
import { createSessionStore, sessionExpiry } from "./sessions.ts";
import type { ErrorBody, ErrorCode, LoginSuccess, SignInOutcome } from "./types.ts";

export type AppDeps = {
  readonly clock: Clock;
  readonly random: RandomSource;
  /** Where the log goes, one JSON line per entry; no logger when absent. */
  readonly log?: { write(msg: string): void };
};

/** The status and the fixed message of each error code of login-api@v1. */
const ERRORS: Readonly<Record<ErrorCode, { readonly status: number; readonly message: string }>> = {
  VALIDATION_FAILED: { status: 400, message: "Username and password must be non-empty strings." },
  INVALID_CREDENTIALS: { status: 401, message: "Incorrect username or password." },
  UNAUTHORIZED: { status: 401, message: "Missing, unknown or expired session token." },
};

const sendError = (reply: FastifyReply, code: ErrorCode) => {
  const body: ErrorBody = { error: { code, message: ERRORS[code].message } };
  return reply.code(ERRORS[code].status).send(body);
};

/** A URL without its query string. */
const pathOf = (url: string): string => url.split("?", 1)[0] ?? "";

/** What the log keeps of a request: the method and the path, nothing a client chose to send beyond them. */
const requestForLog = (request: { readonly method: string; readonly url: string }) => ({
  method: request.method,
  path: pathOf(request.url),
});

/**
 * The service of login-api@v1, built from an injected clock and random source
 * (RFC §7). Production passes the system clock and `crypto.randomBytes`
 * (`main.ts`); tests pass a clock they move and a deterministic source.
 */
export function buildApp(deps: AppDeps): FastifyInstance {
  const credentials = createCredentialCheck(demoAccounts);
  const sessions = createSessionStore(deps);

  const signIn = (contentType: string | undefined, raw: string): SignInOutcome => {
    const login = parseLogin(contentType, raw);
    if (!login) return { tag: "VALIDATION_FAILED" };
    const account = credentials.check(login.username, login.password);
    if (!account) return { tag: "INVALID_CREDENTIALS" };
    // The store accepts any expiry; the 30-minute lifetime of G3 is applied here.
    const expiresAt = sessionExpiry(deps.clock.now());
    const token = sessions.start(account.id, expiresAt);
    return { tag: "session", token, session: { userId: account.id, expiresAt } };
  };

  // RFC §9: no password and no session token in the log. Fastify never logs
  // headers or bodies; its request serializer logs the URL with its query, so
  // this one logs the path alone.
  const app = fastify({
    logger: deps.log ? { stream: deps.log, serializers: { req: requestForLog } } : false,
  });

  // Fastify's own 404 handler logs "Route {method}:{url} not found" with the
  // query. Same answer body, no log line beyond the request's own two.
  app.setNotFoundHandler((request, reply) =>
    reply.code(404).send({ message: `Route ${request.method}:${pathOf(request.url)} not found`, error: "Not Found", statusCode: 404 }),
  );

  // Fastify's parsers answer a body that is not JSON with their own 400 and an
  // unsupported media type with 415. Every body reaches the route as a string
  // instead, and `parseLogin` decides case 1 of the contract in one place.
  app.removeAllContentTypeParsers();
  app.addContentTypeParser("*", { parseAs: "string" }, (_request, body, done) => done(null, body));

  app.post("/api/login", async (request, reply) => {
    const raw = typeof request.body === "string" ? request.body : "";
    const outcome = signIn(request.headers["content-type"], raw);
    if (outcome.tag !== "session") return sendError(reply, outcome.tag);
    const body: LoginSuccess = {
      token: outcome.token,
      tokenType: "Bearer",
      expiresAt: outcome.session.expiresAt.toISOString(),
    };
    return reply.code(200).send(body);
  });

  app.get("/api/me", async (request, reply) => {
    const token = bearerToken(request.headers.authorization);
    const session = token === undefined ? undefined : sessions.lookup(token);
    const profile = session && profileOf(demoAccounts, session.userId);
    return profile ? reply.code(200).send(profile) : sendError(reply, "UNAUTHORIZED");
  });

  return app;
}
