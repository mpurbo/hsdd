import { describe, it, expect } from "vitest";
import { loadFixtures, type FixtureCase } from "../src/fixtures.ts";
import { parseAnswerBody, replayCase, verdict, wireRequest, type Answer, type Send, type WireRequest } from "../src/replay.ts";
import { fixture } from "./support.ts";

const cases = loadFixtures();

/**
 * A fake service for the replay of one case: a sign-in that a `me-*` case
 * needs first is answered by the login fixture with the same payload, and
 * every other request by the response of the case itself.
 */
function fixtureService(current: string) {
  const seen: WireRequest[] = [];
  const answerOf = (c: FixtureCase): Answer => ({ status: c.response.status, body: c.response.body });
  const send: Send = async (r) => {
    seen.push(r);
    const signIn = current.startsWith("me-") && r.path === "/api/login";
    const login = cases.find((c) => c.request.path === "/api/login" && wireRequest(c).payload === r.payload);
    if (signIn && !login) throw new Error(`no login fixture for ${r.payload}`);
    return answerOf(signIn ? login! : fixture(current));
  };
  return { send, seen };
}

const loginAnswer = (body: Record<string, unknown>): Answer => ({
  status: 200,
  body: { ...(fixture("login-ayu").response.body as object), ...body },
});

describe("wire request", () => {
  it("puts the token in place of {{token}}", () => {
    expect(wireRequest(fixture("me-ayu"), "t").headers["authorization"]).toBe("Bearer t");
  });

  it("sends a body as JSON and a rawBody unchanged", () => {
    expect(wireRequest(fixture("login-ayu")).payload).toBe(JSON.stringify(fixture("login-ayu").request.body));
    expect(wireRequest(fixture("login-body-not-json")).payload).toBe(fixture("login-body-not-json").request.rawBody);
  });

  it("sends no payload for a GET", () => {
    expect(wireRequest(fixture("me-no-header")).payload).toBeUndefined();
  });
});

describe("answer body", () => {
  it("parses JSON and keeps any other text as it is", () => {
    expect(parseAnswerBody(JSON.stringify(fixture("me-ayu").response.body))).toEqual(fixture("me-ayu").response.body);
    expect(parseAnswerBody("not json")).toBe("not json");
  });
});

describe("verdict", () => {
  for (const c of cases) {
    it(`accepts the response of ${c.case} itself`, () => {
      expect(verdict(c, c.response)).toEqual([]);
    });
  }

  it("accepts another token and expiresAt in a login 200 when they match loginSuccess", () => {
    const answer = loginAnswer({ token: "B".repeat(43), expiresAt: "2030-01-01T00:00:00.000Z" });
    expect(verdict(fixture("login-ayu"), answer)).toEqual([]);
  });

  it("rejects a token that does not match loginSuccess", () => {
    expect(verdict(fixture("login-ayu"), loginAnswer({ token: "B".repeat(42) }))).not.toEqual([]);
  });

  it("rejects a tokenType other than Bearer", () => {
    expect(verdict(fixture("login-ayu"), loginAnswer({ tokenType: "bearer" }))).not.toEqual([]);
  });

  it("rejects another status", () => {
    const c = fixture("login-wrong-password");
    expect(verdict(c, { status: 400, body: c.response.body })).not.toEqual([]);
  });

  it("rejects a profile with a field beyond the five (G5)", () => {
    const c = fixture("me-ayu");
    expect(verdict(c, { status: 200, body: { ...(c.response.body as object), password: "x" } })).not.toEqual([]);
  });

  it("rejects an error body of another case", () => {
    const c = fixture("login-wrong-password");
    expect(verdict(c, fixture("me-no-header").response)).not.toEqual([]);
  });
});

describe("replay of a case", () => {
  for (const c of cases) {
    it(`passes ${c.case} against a service that answers the fixtures`, async () => {
      const service = fixtureService(c.case);
      expect(await replayCase(c, cases, service.send, () => {})).toEqual({ tag: "pass" });
    });
  }

  it("signs in with login-budi first for session:budi and sends its token", async () => {
    const service = fixtureService("me-budi");
    await replayCase(fixture("me-budi"), cases, service.send, () => {});
    expect(service.seen.map((r) => r.path)).toEqual(["/api/login", "/api/me"]);
    expect(service.seen[0]?.payload).toBe(wireRequest(fixture("login-budi")).payload);
    const token = (fixture("login-budi").response.body as { token: string }).token;
    expect(service.seen[1]?.headers["authorization"]).toBe(`Bearer ${token}`);
  });

  it("moves the clock between the sign-in and the request of expired-session:ayu", async () => {
    const service = fixtureService("me-expired-token");
    const order: string[] = [];
    const send: Send = async (r) => (order.push(r.path), service.send(r));
    await replayCase(fixture("me-expired-token"), cases, send, () => order.push("expire"));
    expect(order).toEqual(["/api/login", "expire", "/api/me"]);
  });

  it("skips expired-session:ayu without a way to move the clock, and sends nothing", async () => {
    const service = fixtureService("me-expired-token");
    const outcome = await replayCase(fixture("me-expired-token"), cases, service.send);
    expect(outcome.tag).toBe("skip");
    expect(service.seen).toEqual([]);
  });

  it("fails a case whose request cannot be sent", async () => {
    const send: Send = async () => {
      throw new Error("fetch failed", { cause: { code: "ECONNREFUSED" } });
    };
    const outcome = await replayCase(fixture("me-no-header"), cases, send);
    expect(outcome).toEqual({ tag: "fail", problems: ["fetch failed (ECONNREFUSED)"] });
  });

  it("fails a session case whose sign-in gives no token", async () => {
    const send: Send = async () => fixture("login-wrong-password").response;
    const outcome = await replayCase(fixture("me-ayu"), cases, send);
    expect(outcome.tag).toBe("fail");
  });
});
