import { describe, it, expect } from "vitest";
import { buildApp } from "../src/app.ts";
import { loadFixtures } from "../src/fixtures.ts";
import { replayCase } from "../src/replay.ts";
import { counterRandom, injectSend, testClock } from "./rig.ts";

/** The 30 minutes by which the Replay rules of login-api@v1 move the clock for `expired-session:ayu`. */
const CONTRACT_EXPIRY_MS = 30 * 60_000;

const cases = loadFixtures();

describe("login-api@v1 replay through app.inject()", () => {
  it("replays all 20 fixture cases", () => {
    expect(cases).toHaveLength(20);
  });

  for (const c of cases) {
    it(`${c.case} (given ${c.given})`, async () => {
      const rig = testClock();
      const app = buildApp({ clock: rig.clock, random: counterRandom() });
      try {
        const outcome = await replayCase(c, cases, injectSend(app), () => rig.advance(CONTRACT_EXPIRY_MS));
        expect(outcome).toEqual({ tag: "pass" });
      } finally {
        await app.close();
      }
    });
  }
});
