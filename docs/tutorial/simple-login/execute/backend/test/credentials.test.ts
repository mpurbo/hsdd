import { describe, it, expect } from "vitest";
import { demoAccounts } from "../src/accounts.ts";
import { createCredentialCheck, hashPassword, type PasswordHash } from "../src/credentials.ts";
import type { Profile } from "../src/types.ts";
import { credentialsOf, responseBodyOf } from "./support.ts";

/** A credential check over the demo accounts whose scrypt calls are counted. */
function countedCheck() {
  let calls = 0;
  const counting: PasswordHash = (password, salt) => {
    calls += 1;
    return hashPassword(password, salt);
  };
  const check = createCredentialCheck(demoAccounts, counting);
  return { check, calls: () => calls };
}

describe("credential check", () => {
  for (const [login, me] of [["login-ayu", "me-ayu"], ["login-budi", "me-budi"]] as const) {
    it(`accepts ${login} with one scrypt comparison (G1)`, () => {
      const { check, calls } = countedCheck();
      const { username, password } = credentialsOf(login);
      expect(check.check(username, password)?.id).toBe(responseBodyOf<Profile>(me).id);
      expect(calls()).toBe(1);
    });
  }

  for (const login of ["login-wrong-password", "login-password-case"]) {
    it(`rejects ${login} with one scrypt comparison (G1, G2)`, () => {
      const { check, calls } = countedCheck();
      const { username, password } = credentialsOf(login);
      expect(check.check(username, password)).toBeUndefined();
      expect(calls()).toBe(1);
    });
  }

  for (const login of ["login-unknown-username", "login-username-case", "login-username-spaces"]) {
    it(`rejects ${login}, an unknown username, with one scrypt comparison (G1, G2)`, () => {
      const { check, calls } = countedCheck();
      const { username, password } = credentialsOf(login);
      expect(check.check(username, password)).toBeUndefined();
      expect(calls()).toBe(1);
    });
  }

  it("uses the real scrypt hash by default", () => {
    const { username, password } = credentialsOf("login-ayu");
    expect(createCredentialCheck(demoAccounts).check(username, password)?.username).toBe(username);
  });
});
