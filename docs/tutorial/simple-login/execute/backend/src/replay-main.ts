import { loadFixtures } from "./fixtures.ts";
import { parseAnswerBody, replayCase, type Send } from "./replay.ts";

/** The service that `npm run replay` checks when `BASE_URL` is not set (D1). */
export const DEFAULT_BASE_URL = "http://localhost:3000";

/** Sends a wire request to the service at `baseUrl` with `fetch`. */
export const fetchSend =
  (baseUrl: string): Send =>
  async (r) => {
    const res = await fetch(new URL(r.path, baseUrl), { method: r.method, headers: r.headers, body: r.payload ?? null });
    return { status: res.status, body: parseAnswerBody(await res.text()) };
  };

/**
 * Replays every fixture case of login-api@v1 against a running service, prints
 * one line per case and a summary, and answers the exit status: 0 only if no
 * case failed. Cases that need an expired session are skipped (D1): this
 * process cannot move the service's clock.
 */
export async function replayAgainst(baseUrl: string, out: (line: string) => void): Promise<number> {
  const cases = loadFixtures();
  const send = fetchSend(baseUrl);
  const counts = { pass: 0, skip: 0, fail: 0 };
  for (const c of cases) {
    const outcome = await replayCase(c, cases, send);
    counts[outcome.tag] += 1;
    if (outcome.tag === "pass") out(`pass ${c.case}`);
    else if (outcome.tag === "skip") out(`skip ${c.case}: ${outcome.reason}`);
    else out(`FAIL ${c.case}: ${outcome.problems.join("; ")}`);
  }
  out(`${counts.pass} passed, ${counts.skip} skipped, ${counts.fail} failed`);
  return counts.fail === 0 ? 0 : 1;
}

if (import.meta.main) {
  process.exitCode = await replayAgainst(process.env["BASE_URL"] ?? DEFAULT_BASE_URL, console.log);
}
