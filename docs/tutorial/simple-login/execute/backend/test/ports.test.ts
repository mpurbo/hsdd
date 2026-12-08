import { describe, it, expect } from "vitest";
import type { Clock, RandomSource, CredentialCheck, SessionStore } from "../src/ports.ts";
import type { Account } from "../src/types.ts";

const ayu: Account = { id: "u1", username: "ayu", displayName: "A", email: "a@x", memberSince: "2020-01-01" };

describe("ports", () => {
  it("admits simple fakes", () => {
    const clock: Clock = { now: () => new Date(0) };
    const random: RandomSource = { bytes: (n) => new Uint8Array(n) };
    const creds: CredentialCheck = { check: (u, p) => (u === "ayu" && p === "x" ? ayu : undefined) };
    const sessions = new Map<string, { userId: string; expiresAt: Date }>();
    const store: SessionStore = {
      start: (userId, expiresAt) => { sessions.set("t", { userId, expiresAt }); return "t"; },
      lookup: (token) => sessions.get(token),
    };
    expect(clock.now().getTime()).toBe(0);
    expect(random.bytes(32)).toHaveLength(32);
    expect(creds.check("ayu", "x")).toBe(ayu);
    expect(store.lookup(store.start("u1", new Date(5)))?.userId).toBe("u1");
  });
});
