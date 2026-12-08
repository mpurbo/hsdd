import { describe, it, expect } from "vitest";
import { demoAccounts, profileOf } from "../src/accounts.ts";
import { checkBody } from "../src/schema.ts";
import type { Profile } from "../src/types.ts";
import { responseBodyOf } from "./support.ts";

describe("profile of a user id", () => {
  for (const name of ["me-ayu", "me-budi"]) {
    it(`answers exactly the profile of ${name} (G5)`, () => {
      const expected = responseBodyOf<Profile>(name);
      const profile = profileOf(demoAccounts, expected.id);
      expect(profile).toStrictEqual(expected);
      expect(Object.keys(profile!).sort()).toEqual(Object.keys(expected).sort());
      expect(checkBody("profile", profile)).toEqual([]);
    });
  }

  it("answers nothing for an id that no account has", () => {
    expect(profileOf(demoAccounts, "u3")).toBeUndefined();
  });
});
