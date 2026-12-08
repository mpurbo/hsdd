import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { StoredAccount } from "./accounts.ts";
import type { CredentialCheck } from "./ports.ts";

/**
 * The scrypt parameters of every stored hash (RFC §4). Pinned here rather
 * than left to Node's defaults, so that a stored hash stays valid if those
 * defaults change.
 */
export const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64, saltBytes: 16 } as const;

/** Derives a password hash from a password and a salt. */
export type PasswordHash = (password: string, salt: Uint8Array) => Uint8Array;

export const hashPassword: PasswordHash = (password, salt) =>
  scryptSync(password, salt, SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p });

/**
 * The target of the comparison for an unknown username. Random bytes, so no
 * password hashes to it; its result is discarded anyway.
 */
const dummy = { salt: randomBytes(SCRYPT.saltBytes), hash: randomBytes(SCRYPT.keylen) };

/**
 * Checks a username and password against the accounts (G1, G2). The username
 * must match exactly. Every call runs exactly one scrypt comparison, against
 * the dummy hash when the username is unknown, so the answer time does not
 * show whether the account exists (RFC §4).
 */
export function createCredentialCheck(
  accounts: readonly StoredAccount[],
  hash: PasswordHash = hashPassword,
): CredentialCheck {
  const byUsername = new Map(
    accounts.map((a) => [
      a.account.username,
      { account: a.account, salt: Buffer.from(a.salt, "hex"), hash: Buffer.from(a.hash, "hex") },
    ]),
  );
  return {
    check(username, password) {
      const stored = byUsername.get(username);
      if (!stored) {
        timingSafeEqual(hash(password, dummy.salt), dummy.hash);
        return undefined;
      }
      return timingSafeEqual(hash(password, stored.salt), stored.hash) ? stored.account : undefined;
    },
  };
}
