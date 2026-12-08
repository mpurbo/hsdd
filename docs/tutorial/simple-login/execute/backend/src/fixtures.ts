import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export type Given = "none" | "session:ayu" | "session:budi" | "expired-session:ayu";

export type FixtureCase = {
  readonly case: string;
  readonly given: Given;
  readonly request: {
    readonly method: "POST" | "GET";
    readonly path: string;
    readonly headers: Readonly<Record<string, string>>;
    readonly body?: unknown;
    readonly rawBody?: string;
  };
  readonly response: { readonly status: number; readonly body: unknown };
  readonly guarantees?: readonly string[];
};

const here = dirname(fileURLToPath(import.meta.url));
export const contractDir = join(here, "..", "..", "hsdd", "contract");
export const fixtureDir = join(contractDir, "fixture", "login-api");

export function loadFixtures(dir: string = fixtureDir): readonly FixtureCase[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as FixtureCase);
}
