import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { demoAccounts } from "../src/accounts.ts";
import { hashPassword } from "../src/credentials.ts";
import { credentialsOf } from "./support.ts";

const hex = (bytes: Uint8Array) => Buffer.from(bytes).toString("hex");

describe("demo accounts", () => {
  for (const name of ["login-ayu", "login-budi"]) {
    it(`stores the password of ${name} as its scrypt hash`, () => {
      const { username, password } = credentialsOf(name);
      const stored = demoAccounts.find((a) => a.account.username === username);
      expect(stored).toBeDefined();
      expect(hex(hashPassword(password, Buffer.from(stored!.salt, "hex")))).toBe(stored!.hash);
    });
  }

  it("gives each account its own 16-byte salt and a 64-byte hash", () => {
    expect(demoAccounts).toHaveLength(2);
    for (const { salt, hash } of demoAccounts) {
      expect(Buffer.from(salt, "hex")).toHaveLength(16);
      expect(Buffer.from(hash, "hex")).toHaveLength(64);
    }
    expect(demoAccounts[0]!.salt).not.toBe(demoAccounts[1]!.salt);
  });

  it("keeps no password in the source", () => {
    const source = readFileSync(fileURLToPath(new URL("../src/accounts.ts", import.meta.url)), "utf8");
    for (const name of ["login-ayu", "login-budi"]) {
      expect(source).not.toContain(credentialsOf(name).password);
    }
  });
});
