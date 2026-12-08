import { describe, it, expect } from "vitest";
import type { Clock, RandomSource } from "../src/ports.ts";
import { createSessionStore } from "../src/sessions.ts";
import { fixture } from "./support.ts";

const clock: Clock = { now: () => new Date("2026-12-08T09:00:00.000Z") };
const later = new Date("2026-12-08T09:30:00.000Z");

/** Fills each draw with its call number: 1, 2, 3, ... */
function counterRandom() {
  const lengths: number[] = [];
  const random: RandomSource = {
    bytes(length) {
      lengths.push(length);
      return new Uint8Array(length).fill(lengths.length);
    },
  };
  return { random, lengths };
}

describe("session store", () => {
  it("mints the token from 32 bytes of the random source, base64url without padding", () => {
    const { random, lengths } = counterRandom();
    const token = createSessionStore({ clock, random }).start("u1", later);
    expect(lengths).toEqual([32]);
    expect(token).toBe(Buffer.from(new Uint8Array(32).fill(1)).toString("base64url"));
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it("resolves a token to its user id and expiry", () => {
    const store = createSessionStore({ clock, ...counterRandom() });
    expect(store.lookup(store.start("u2", later))).toEqual({ userId: "u2", expiresAt: later });
  });

  it("keeps an earlier session of the same user after a second sign-in (G4)", () => {
    const store = createSessionStore({ clock, ...counterRandom() });
    const first = store.start("u1", later);
    const second = store.start("u1", later);
    expect(second).not.toBe(first);
    expect(store.lookup(first)?.userId).toBe("u1");
    expect(store.lookup(second)?.userId).toBe("u1");
  });

  it("resolves no token that it did not issue", () => {
    const store = createSessionStore({ clock, ...counterRandom() });
    store.start("u1", later);
    const unknown = fixture("me-unknown-token").request.headers["authorization"]!.replace(/^Bearer /, "");
    expect(store.lookup(unknown)).toBeUndefined();
  });

  it("refuses a repeated token rather than end another session (G4)", () => {
    const random: RandomSource = { bytes: (length) => new Uint8Array(length).fill(7) };
    const store = createSessionStore({ clock, random });
    const first = store.start("u1", later);
    expect(() => store.start("u2", later)).toThrow("session token collision");
    expect(store.lookup(first)?.userId).toBe("u1");
  });
});
