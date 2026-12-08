import { afterEach, describe, it, expect } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../src/app.ts";
import { wireRequest, type Answer, type WireRequest } from "../src/replay.ts";
import { checkBody } from "../src/schema.ts";
import { counterRandom, injectSend, testClock } from "./rig.ts";
import { fixture, responseBodyOf } from "./support.ts";

const MINUTE = 60_000;

let app: FastifyInstance | undefined;
afterEach(async () => {
  await app?.close();
  app = undefined;
});

function rig() {
  const time = testClock();
  app = buildApp({ clock: time.clock, random: counterRandom() });
  return { ...time, send: injectSend(app) };
}

const tokenOf = (answer: Answer) => (answer.body as { token: string }).token;

/** `login-ayu` with its content-type header changed or removed, or its payload replaced. */
function loginAyu(change: { contentType?: string | null; payload?: string }): WireRequest {
  const base = wireRequest(fixture("login-ayu"));
  const { ["content-type"]: _ct, ...rest } = base.headers;
  const headers =
    change.contentType === null ? rest : { ...base.headers, ...(change.contentType ? { "content-type": change.contentType } : {}) };
  return { ...base, headers, ...(change.payload === undefined ? {} : { payload: change.payload }) };
}

const validationFailed = { status: 400, body: responseBodyOf("login-form-encoded") };

describe("session lifetime at the HTTP boundary (G3)", () => {
  it("answers an expiresAt 30 minutes after the clock's time at sign-in", async () => {
    const { send, now } = rig();
    const signedInAt = now();
    const answer = await send(wireRequest(fixture("login-ayu")));
    expect(answer.status).toBe(200);
    expect((answer.body as { expiresAt: string }).expiresAt).toBe(new Date(signedInAt + 30 * MINUTE).toISOString());
  });

  it("still answers the profile at 30 minutes minus 1 ms", async () => {
    const { send, advance } = rig();
    const token = tokenOf(await send(wireRequest(fixture("login-ayu"))));
    advance(30 * MINUTE - 1);
    expect(await send(wireRequest(fixture("me-ayu"), token))).toEqual(fixture("me-ayu").response);
  });
});

describe("sessions of one user (G4)", () => {
  it("gives each sign-in a new token and keeps the earlier one valid", async () => {
    const { send } = rig();
    const first = tokenOf(await send(wireRequest(fixture("login-ayu"))));
    const second = tokenOf(await send(wireRequest(fixture("login-ayu"))));
    expect(second).not.toBe(first);
    for (const token of [first, second]) {
      expect(await send(wireRequest(fixture("me-ayu"), token))).toEqual(fixture("me-ayu").response);
    }
  });
});

describe("media type and body of POST /api/login", () => {
  it("counts application/json; charset=utf-8 as application/json", async () => {
    const { send } = rig();
    const answer = await send(loginAyu({ contentType: "application/json; charset=utf-8" }));
    expect(answer.status).toBe(200);
    expect(checkBody("loginSuccess", answer.body)).toEqual([]);
  });

  it("answers 400 VALIDATION_FAILED, not Fastify's 415, to text/plain", async () => {
    const { send } = rig();
    expect(await send(loginAyu({ contentType: "text/plain" }))).toEqual(validationFailed);
  });

  it("answers 400 VALIDATION_FAILED to a request without a content type", async () => {
    const { send } = rig();
    expect(await send(loginAyu({ contentType: null }))).toEqual(validationFailed);
  });

  it("answers 400 VALIDATION_FAILED, not Fastify's own 400, to an empty JSON body", async () => {
    const { send } = rig();
    expect(await send(loginAyu({ payload: "" }))).toEqual(validationFailed);
  });
});
