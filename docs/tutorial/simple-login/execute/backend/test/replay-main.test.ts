import { readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { describe, it, expect } from "vitest";
import { fastify, type FastifyInstance } from "fastify";
import { buildApp } from "../src/app.ts";
import { DEFAULT_BASE_URL, replayAgainst } from "../src/replay-main.ts";
import { systemClock, systemRandom } from "../src/main.ts";

const scripts = (): Record<string, string> =>
  JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).scripts;

/** Runs `replayAgainst` on a listening app and collects its printed lines. */
async function replayOn(app: FastifyInstance) {
  await app.listen({ port: 0, host: "127.0.0.1" });
  try {
    const { port } = app.server.address() as AddressInfo;
    const lines: string[] = [];
    const status = await replayAgainst(`http://127.0.0.1:${port}`, (line) => lines.push(line));
    return { status, lines };
  } finally {
    await app.close();
  }
}

describe("replay script", () => {
  it("runs through npm run replay against http://localhost:3000 by default", () => {
    expect(scripts()["replay"]).toBe("node src/replay-main.ts");
    expect(DEFAULT_BASE_URL).toBe("http://localhost:3000");
  });

  it("exits 0 against the service, with me-expired-token skipped", async () => {
    const { status, lines } = await replayOn(buildApp({ clock: systemClock, random: systemRandom }));
    expect(status).toBe(0);
    expect(lines.filter((l) => l.startsWith("pass "))).toHaveLength(19);
    expect(lines.filter((l) => l.startsWith("skip "))).toEqual([
      "skip me-expired-token: needs the service's clock moved forward by 30 minutes",
    ]);
    expect(lines.at(-1)).toBe("19 passed, 1 skipped, 0 failed");
  });

  it("exits 1 against a service that answers no fixture", async () => {
    const { status, lines } = await replayOn(fastify());
    expect(status).toBe(1);
    expect(lines.filter((l) => l.startsWith("FAIL "))).toHaveLength(19);
    expect(lines.at(-1)).toBe("0 passed, 1 skipped, 19 failed");
  });
});
