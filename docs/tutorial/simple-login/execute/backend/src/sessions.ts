import type { Clock, RandomSource, SessionStore } from "./ports.ts";
import type { Session } from "./types.ts";

/** 32 random bytes, so a base64url token of 43 characters (RFC §3). */
const TOKEN_BYTES = 32;

/** A session lasts 30 minutes from sign-in, and using it does not extend it (ADR-001). */
export const SESSION_LIFETIME_MS = 30 * 60 * 1000;

/** The end of a session that starts at `signInTime` (G3). */
export const sessionExpiry = (signInTime: Date): Date => new Date(signInTime.getTime() + SESSION_LIFETIME_MS);

/**
 * The in-memory session store of ADR-001: a Map from session token to user id
 * and expiry. Every sign-in adds a session and none ends another (G4).
 */
export function createSessionStore(deps: { readonly clock: Clock; readonly random: RandomSource }): SessionStore {
  const sessions = new Map<string, Session>();
  return {
    start(userId, expiresAt) {
      const token = Buffer.from(deps.random.bytes(TOKEN_BYTES)).toString("base64url");
      // With 256 random bits this never happens; a random source that repeats
      // would otherwise replace another user's session without a trace.
      if (sessions.has(token)) throw new Error("session token collision");
      sessions.set(token, { userId, expiresAt });
      return token;
    },
    lookup(token) {
      const session = sessions.get(token);
      // From expiresAt on, the token no longer resolves (G3). Expired entries
      // stay in the Map: a demo process holds few, and ADR-001 ends them all
      // at restart.
      return session && deps.clock.now().getTime() < session.expiresAt.getTime() ? session : undefined;
    },
  };
}
