import { describe, it, expect } from "vitest";
import { loadFixtures } from "../src/fixtures.ts";

describe("fixture rig", () => {
  it("loads the 20 cases of login-api@v1 in place", () => {
    const cases = loadFixtures();
    expect(cases).toHaveLength(20);
    expect(cases.map((c) => c.case)).toContain("login-ayu");
    expect(new Set(cases.map((c) => c.case)).size).toBe(20);
  });
});
