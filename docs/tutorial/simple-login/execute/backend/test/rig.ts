import type { FastifyInstance } from "fastify";
import type { Clock, RandomSource } from "../src/ports.ts";
import { parseAnswerBody, type Send } from "../src/replay.ts";

/** The sign-in time of the rig, so a session started at once ends at the fixtures' 09:30. */
export const START = new Date("2026-12-08T09:00:00.000Z").getTime();

/** A clock that the test moves; it starts at `START`. */
export function testClock(): { readonly clock: Clock; advance(ms: number): void; now(): number } {
  let now = START;
  return {
    clock: { now: () => new Date(now) },
    advance: (ms) => void (now += ms),
    now: () => now,
  };
}

/**
 * Fills draw n with the byte n, from 1. It never yields 32 zero bytes, which
 * would mint the token of `me-unknown-token`.
 */
export function counterRandom(): RandomSource {
  let draws = 0;
  return { bytes: (length) => new Uint8Array(length).fill(++draws) };
}

/** Sends a wire request through `app.inject()`. */
export const injectSend =
  (app: FastifyInstance): Send =>
  async (r) => {
    const res = await app.inject({
      method: r.method as "GET" | "POST",
      url: r.path,
      headers: r.headers,
      ...(r.payload === undefined ? {} : { payload: r.payload }),
    });
    return { status: res.statusCode, body: parseAnswerBody(res.body) };
  };
