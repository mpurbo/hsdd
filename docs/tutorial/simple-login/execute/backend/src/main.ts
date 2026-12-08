import { randomBytes } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { buildApp } from "./app.ts";
import type { Clock, RandomSource } from "./ports.ts";

/** The port of the service (RFC §1, D1). */
export const PORT = 3000;

export const systemClock: Clock = { now: () => new Date() };

export const systemRandom: RandomSource = { bytes: (length) => randomBytes(length) };

/**
 * Starts the service with the system clock and `crypto.randomBytes`, and
 * resolves once it listens. `localhost` keeps the demo off the network and is
 * the address the web app's dev proxy targets.
 */
export async function start(
  options: { readonly port?: number; readonly host?: string; readonly log?: { write(msg: string): void } } = {},
): Promise<FastifyInstance> {
  const app = buildApp({ clock: systemClock, random: systemRandom, log: options.log ?? process.stdout });
  await app.listen({ port: options.port ?? PORT, host: options.host ?? "localhost" });
  return app;
}

if (import.meta.main) {
  const app = await start();
  // Close on Ctrl-C or a stop signal, so the process ends with status 0.
  for (const signal of ["SIGINT", "SIGTERM"] as const) process.once(signal, () => void app.close());
}
