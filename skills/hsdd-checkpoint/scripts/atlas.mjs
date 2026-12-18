#!/usr/bin/env node
// The atlas script: writes hsdd/management/atlas.md from the tree, the main
// branch of the spec repository and the evidence of each phase. Run from the
// directory that holds hsdd/. The same tree, repositories and date give the
// same bytes.
import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { AtlasError, readInput } from "./lib/read.mjs";
import { atlasView } from "./lib/status.mjs";
import { renderAtlas } from "./lib/render.mjs";

export const USAGE = "usage: atlas.mjs --date YYYY-MM-DD [--repo PATH]... [--main-ref REF] [--out PATH]";

const DEFAULT_OUT = "hsdd/management/atlas.md";
const OPTIONS = new Map([["--date", "date"], ["--main-ref", "mainRef"], ["--out", "out"]]);

// The arguments, or null when argv holds an argument this command does not
// know or an option without its value. The last of a repeated option wins,
// except `--repo`, which names one repository each time.
export function parseArgs(argv) {
  const args = { date: null, repos: [], mainRef: null, out: null };
  for (let i = 0; i < argv.length; i += 2) {
    const flag = argv[i];
    const value = argv[i + 1];
    if (!OPTIONS.has(flag) && flag !== "--repo") return null;
    if (value === undefined || value.startsWith("--")) return null;
    if (flag === "--repo") args.repos.push(value);
    else args[OPTIONS.get(flag)] = value;
  }
  return args;
}

const isCalendarDate = (s) => {
  const t = /^\d{4}-\d{2}-\d{2}$/.test(s) ? Date.parse(`${s}T00:00:00Z`) : NaN;
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === s;
};

export function main(argv, { cwd = process.cwd(), out = console } = {}) {
  const args = parseArgs(argv);
  if (!args || !args.date || !isCalendarDate(args.date)) {
    out.log(USAGE);
    return 2;
  }
  let input;
  try {
    input = readInput(cwd, { date: args.date, repos: args.repos, mainRef: args.mainRef });
  } catch (e) {
    if (!(e instanceof AtlasError)) throw e;
    out.error(e.message);
    return 1;
  }
  const text = renderAtlas(atlasView(input));
  for (const w of input.warnings) out.error(`warning: ${w}`);
  const path = resolve(cwd, args.out ?? DEFAULT_OUT);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
  return 0;
}

const runDirectly = () => {
  try {
    return Boolean(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};

if (runDirectly()) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
