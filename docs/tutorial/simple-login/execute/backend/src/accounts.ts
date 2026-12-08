import type { Account, Profile } from "./types.ts";

/**
 * A built-in account with its password stored as a scrypt hash (RFC §4).
 * The salt and the hash sit beside the account, not on it, so the account
 * object is the profile and can never carry them (G5).
 */
export type StoredAccount = {
  readonly account: Account;
  /** 16 random bytes, hex. */
  readonly salt: string;
  /** scrypt of the password with `salt`, parameters `SCRYPT`, hex. */
  readonly hash: string;
};

/** The demo accounts of the PRD. The passwords themselves are not in the source. */
export const demoAccounts: readonly StoredAccount[] = [
  {
    account: {
      id: "u1",
      username: "ayu",
      displayName: "Ayu Lestari",
      email: "ayu@example.com",
      memberSince: "2024-03-14",
    },
    salt: "7ba3b2d5bca740a2f027e8e9f6ea8620",
    hash: "dbf2a094b06fe11956b57164fb7729ace8eb1926419315f5f03b9f42d95d85c4805e65f4e384d4bb3c5c6d789b0e3b59d993da87ba35533d5d1e0a9d655f9fbb",
  },
  {
    account: {
      id: "u2",
      username: "budi",
      displayName: "Budi Santoso",
      email: "budi@example.com",
      memberSince: "2025-01-09",
    },
    salt: "433090ae45ada35b7c929a6810872141",
    hash: "d1972aa33706024dba78ef6e4240d78f1ef9fa9eecf29a445f95fc6bc113b6333a19f68b1c4a49b5ba59807727996fe0cb3241ab8c193a79aae46ddcade63c2d",
  },
];

/** The profile of a user id (G5): the account itself, which holds exactly the five profile fields. */
export const profileOf = (accounts: readonly StoredAccount[], userId: string): Profile | undefined =>
  accounts.find((a) => a.account.id === userId)?.account;
