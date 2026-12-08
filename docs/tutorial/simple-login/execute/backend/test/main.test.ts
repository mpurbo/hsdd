import { readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { describe, it, expect } from "vitest";
import { PORT, start, systemClock, systemRandom } from "../src/main.ts";
import { wireRequest } from "../src/replay.ts";
import { fixture } from "./support.ts";

const scripts = (): Record<string, string> =>
  JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).scripts;

describe("system dependencies", () => {
  it("reads the system clock", () => {
    const before = Date.now();
    const now = systemClock.now().getTime();
    expect(now).toBeGreaterThanOrEqual(before);
    expect(now).toBeLessThanOrEqual(Date.now());
  });

  it("draws fresh random bytes", () => {
    const a = systemRandom.bytes(32);
    const b = systemRandom.bytes(32);
    expect(a).toHaveLength(32);
    expect(Buffer.from(a).equals(Buffer.from(b))).toBe(false);
  });
});

describe("entry point", () => {
  it("listens on port 3000 by default, through npm start", () => {
    expect(PORT).toBe(3000);
    expect(scripts()["start"]).toBe("node src/main.ts");
  });

  it("serves a sign-in over HTTP that ends 30 minutes after the request (G3)", async () => {
    const app = await start({ port: 0, log: { write: () => {} } });
    try {
      const { port } = app.server.address() as AddressInfo;
      const login = wireRequest(fixture("login-ayu"));
      const before = Date.now();
      const res = await fetch(`http://localhost:${port}${login.path}`, {
        method: login.method,
        headers: login.headers,
        body: login.payload ?? null,
      });
      const after = Date.now();
      expect(res.status).toBe(200);
      const expiresAt = Date.parse(((await res.json()) as { expiresAt: string }).expiresAt);
      expect(expiresAt).toBeGreaterThanOrEqual(before + 30 * 60_000);
      expect(expiresAt).toBeLessThanOrEqual(after + 30 * 60_000);
    } finally {
      await app.close();
    }
  });
});
