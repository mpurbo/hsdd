import { describe, it, expect } from "vitest";
import type { Clock, RandomSource } from "../src/ports.ts";
import { createSessionStore, sessionExpiry, SESSION_LIFETIME_MS } from "../src/sessions.ts";

const MINUTE = 60_000;
const signIn = new Date("2026-12-08T09:00:00.000Z").getTime();

/** A clock that the test moves; it starts at the sign-in time. */
function testRig() {
  let now = signIn;
  const clock: Clock = { now: () => new Date(now) };
  let draws = 0;
  const random: RandomSource = { bytes: (n) => new Uint8Array(n).fill(++draws) };
  return { store: createSessionStore({ clock, random }), clock, at: (ms: number) => (now = signIn + ms) };
}

describe("session expiry (G3)", () => {
  it("ends a session 30 minutes after sign-in", () => {
    expect(SESSION_LIFETIME_MS).toBe(30 * MINUTE);
    expect(sessionExpiry(new Date(signIn)).getTime()).toBe(signIn + 30 * MINUTE);
  });

  it("resolves a token until just before its expiry and never from its expiry on", () => {
    const { store, clock, at } = testRig();
    const token = store.start("u1", sessionExpiry(clock.now()));
    at(30 * MINUTE - 1);
    expect(store.lookup(token)?.userId).toBe("u1");
    at(30 * MINUTE);
    expect(store.lookup(token)).toBeUndefined();
    at(31 * MINUTE);
    expect(store.lookup(token)).toBeUndefined();
  });

  it("does not extend a session when it is used", () => {
    const { store, clock, at } = testRig();
    const token = store.start("u1", sessionExpiry(clock.now()));
    at(29 * MINUTE);
    expect(store.lookup(token)).toBeDefined();
    at(30 * MINUTE);
    expect(store.lookup(token)).toBeUndefined();
  });

  it("keeps each session of a user on its own expiry after a second sign-in (G3, G4)", () => {
    const { store, clock, at } = testRig();
    const first = store.start("u1", sessionExpiry(clock.now()));
    at(10 * MINUTE);
    const second = store.start("u1", sessionExpiry(clock.now()));
    at(29 * MINUTE);
    expect(store.lookup(first)?.userId).toBe("u1");
    at(30 * MINUTE);
    expect(store.lookup(first)).toBeUndefined();
    expect(store.lookup(second)?.userId).toBe("u1");
    at(40 * MINUTE - 1);
    expect(store.lookup(second)?.userId).toBe("u1");
    at(40 * MINUTE);
    expect(store.lookup(second)).toBeUndefined();
  });
});
