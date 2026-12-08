import { isDeepStrictEqual } from "node:util";
import type { FixtureCase, Given } from "./fixtures.ts";
import { checkBody, type Definition } from "./schema.ts";

/** A request as it goes on the wire. `payload` is the body text, when there is one. */
export type WireRequest = {
  readonly method: string;
  readonly path: string;
  readonly headers: Readonly<Record<string, string>>;
  readonly payload?: string;
};

export type Answer = { readonly status: number; readonly body: unknown };

/** Sends one request to the service under test: `app.inject()` in-process, `fetch` out of process. */
export type Send = (request: WireRequest) => Promise<Answer>;

export type Outcome =
  | { readonly tag: "pass" }
  | { readonly tag: "fail"; readonly problems: readonly string[] }
  | { readonly tag: "skip"; readonly reason: string };

/** The fixture request, with `token` in place of `{{token}}`; `body` as JSON, `rawBody` unchanged. */
export function wireRequest(c: FixtureCase, token?: string): WireRequest {
  const headers = Object.fromEntries(
    Object.entries(c.request.headers).map(([k, v]) => [k, token === undefined ? v : v.replaceAll("{{token}}", token)]),
  );
  const payload = c.request.rawBody ?? (c.request.body === undefined ? undefined : JSON.stringify(c.request.body));
  return { method: c.request.method, path: c.request.path, headers, ...(payload === undefined ? {} : { payload }) };
}

/** An answer body: its JSON value, or the text itself when it is not JSON. */
export function parseAnswerBody(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

const isLoginSuccess = (c: FixtureCase) => c.request.path === "/api/login" && c.response.status === 200;

/** The schema definition of the fixture's endpoint and status. */
function definitionOf(c: FixtureCase): Definition {
  if (c.response.status !== 200) return "errorBody";
  return c.request.path === "/api/login" ? "loginSuccess" : "profile";
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * The problems of an answer by the Replay rules of login-api@v1; empty when it
 * matches. The body must match the schema definition of the fixture's endpoint
 * and status. Every value must equal the fixture's, except `token` and
 * `expiresAt` of a login 200, which differ at every run and are checked
 * against `loginSuccess` only.
 */
export function verdict(c: FixtureCase, answer: Answer): readonly string[] {
  const expected = c.response;
  const volatile = isLoginSuccess(c) && isRecord(answer.body) && isRecord(expected.body);
  const compared = volatile
    ? { ...answer.body, token: expected.body["token"], expiresAt: expected.body["expiresAt"] }
    : answer.body;
  return [
    ...(answer.status === expected.status ? [] : [`status ${answer.status}, expected ${expected.status}`]),
    ...checkBody(definitionOf(c), answer.body).map((e) => `body against ${definitionOf(c)}: ${e}`),
    ...(isDeepStrictEqual(compared, expected.body) ? [] : [`body ${JSON.stringify(answer.body)} differs from the fixture`]),
  ];
}

/** The login fixture whose answer gives the token that a `given` needs. */
const signInCase: Readonly<Record<Given, string | undefined>> = {
  none: undefined,
  "session:ayu": "login-ayu",
  "session:budi": "login-budi",
  "expired-session:ayu": "login-ayu",
};

function describeError(e: unknown): string {
  if (!(e instanceof Error)) return String(e);
  const code = isRecord(e.cause) ? e.cause["code"] : undefined;
  return typeof code === "string" ? `${e.message} (${code})` : e.message;
}

/**
 * Replays one fixture case by the Replay rules of login-api@v1. A `session:*`
 * case signs in with its login fixture first and puts that token in place of
 * `{{token}}`. `expired-session:ayu` also calls `expire` between the sign-in
 * and the request, to move the service's clock forward by 30 minutes; without
 * `expire` (a service in another process) the case is skipped.
 */
export async function replayCase(
  c: FixtureCase,
  cases: readonly FixtureCase[],
  send: Send,
  expire?: () => void,
): Promise<Outcome> {
  if (c.given === "expired-session:ayu" && !expire) {
    return { tag: "skip", reason: "needs the service's clock moved forward by 30 minutes" };
  }
  try {
    let token: string | undefined;
    const login = signInCase[c.given];
    if (login !== undefined) {
      const loginCase = cases.find((l) => l.case === login);
      if (!loginCase) return { tag: "fail", problems: [`no fixture ${login} for given ${c.given}`] };
      const answer = await send(wireRequest(loginCase));
      const issued = isRecord(answer.body) ? answer.body["token"] : undefined;
      if (answer.status !== 200 || typeof issued !== "string") {
        return { tag: "fail", problems: [`given ${c.given}: ${login} answered ${answer.status} without a token`] };
      }
      token = issued;
    }
    if (c.given === "expired-session:ayu") expire?.();
    const problems = verdict(c, await send(wireRequest(c, token)));
    return problems.length === 0 ? { tag: "pass" } : { tag: "fail", problems };
  } catch (e) {
    return { tag: "fail", problems: [describeError(e)] };
  }
}
