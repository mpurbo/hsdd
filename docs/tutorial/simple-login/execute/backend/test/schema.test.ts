import { describe, it, expect } from "vitest";
import { loadFixtures } from "../src/fixtures.ts";
import { validateRoot, checkBody } from "../src/schema.ts";

describe("schema", () => {
  for (const c of loadFixtures()) {
    it(`fixture ${c.case} matches the schema root`, () => {
      expect(validateRoot(c)).toEqual([]);
    });
  }

  it("checks a body against a definition", () => {
    const me = loadFixtures().find((c) => c.case === "me-ayu")!;
    expect(checkBody("profile", me.response.body)).toEqual([]);
    expect(checkBody("profile", { ...(me.response.body as object), password: "x" })).not.toEqual([]);
    expect(checkBody("errorBody", me.response.body)).not.toEqual([]);
  });

  it("rejects a mutant fixture at the root", () => {
    const c = loadFixtures()[0]!;
    expect(validateRoot({ ...c, given: "bogus" })).not.toEqual([]);
  });
});
