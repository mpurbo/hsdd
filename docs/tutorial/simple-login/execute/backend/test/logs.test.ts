import { describe, it, expect } from "vitest";
import { buildApp } from "../src/app.ts";
import { loadFixtures } from "../src/fixtures.ts";
import { replayCase, wireRequest, type Send } from "../src/replay.ts";
import { counterRandom, injectSend, testClock } from "./rig.ts";
import { credentialsOf, fixture } from "./support.ts";

const cases = loadFixtures();

/** Every password that a fixture sends. */
const passwords = [
  ...new Set(
    cases
      .filter((c) => c.request.path === "/api/login" && c.request.body !== undefined)
      .map((c) => (c.request.body as { password?: unknown }).password)
      .filter((p): p is string => typeof p === "string" && p !== ""),
  ),
];

/**
 * Runs every fixture case, and three requests that tempt a default Fastify
 * set-up to log a password, through one app whose log goes to a string. It
 * returns the log and every session token that the service issued.
 */
async function loggedRun() {
  const lines: string[] = [];
  const rig = testClock();
  const app = buildApp({ clock: rig.clock, random: counterRandom(), log: { write: (msg: string) => void lines.push(msg) } });
  const tokens: string[] = [];
  const inject = injectSend(app);
  const send: Send = async (r) => {
    const answer = await inject(r);
    const token = (answer.body as { token?: unknown } | undefined)?.token;
    if (typeof token === "string") tokens.push(token);
    return answer;
  };
  try {
    for (const c of cases) await replayCase(c, cases, send, () => rig.advance(30 * 60_000));

    const ayu = wireRequest(fixture("login-ayu"));
    const { password } = credentialsOf("login-ayu");
    // login-ayu's body with the quotes around the password removed, so it is not
    // JSON: V8's parse error quotes the text around the error, the password.
    await send({ ...ayu, payload: ayu.payload!.replace(`"${password}"`, password) });
    // A password in the query string of a route, and of a path with no route.
    await send({ ...ayu, path: `${ayu.path}?password=${password}` });
    await send({ method: "GET", path: `${ayu.path}?password=${password}`, headers: {} });
  } finally {
    await app.close();
  }
  return { log: lines.join(""), tokens };
}

describe("logs (RFC §9)", () => {
  it("log every request", async () => {
    const { log } = await loggedRun();
    expect(log).toContain("incoming request");
    expect(log).toContain("request completed");
  });

  it("hold no password that a request sent", async () => {
    const { log } = await loggedRun();
    expect(passwords.length).toBeGreaterThanOrEqual(3);
    for (const password of passwords) expect(log).not.toContain(password);
  });

  it("hold no session token, issued or sent", async () => {
    const { log, tokens } = await loggedRun();
    const unknown = fixture("me-unknown-token").request.headers["authorization"]!.replace(/^Bearer /, "");
    expect(tokens.length).toBeGreaterThan(0);
    for (const token of [...tokens, unknown]) expect(log).not.toContain(token);
  });
});
