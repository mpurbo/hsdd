import type { Account, Session } from "./types.ts";

export interface Clock {
  now(): Date;
}

export interface RandomSource {
  bytes(length: number): Uint8Array;
}

export interface CredentialCheck {
  check(username: string, password: string): Account | undefined;
}

export interface SessionStore {
  /** Starts a session for the user id and returns its session token. */
  start(userId: string, expiresAt: Date): string;
  lookup(token: string): Session | undefined;
}
