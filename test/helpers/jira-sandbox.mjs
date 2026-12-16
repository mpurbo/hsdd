// Runs a case with a temporary home and a temporary working directory, so that
// a credentials file written by mistake lands in neither the repository nor
// the real home. Restores the environment and the working directory, and
// removes both directories, even when the case throws.
import { existsSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const KEYS = ["HOME", "USERPROFILE", "XDG_CONFIG_HOME"];

export async function inTempHome(body) {
  const home = realpathSync(mkdtempSync(join(tmpdir(), "jira-sandbox-home-")));
  const cwd = realpathSync(mkdtempSync(join(tmpdir(), "jira-sandbox-cwd-")));
  const savedEnv = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));
  const savedCwd = process.cwd();
  process.env.HOME = home;
  process.env.USERPROFILE = home;
  delete process.env.XDG_CONFIG_HOME;
  process.chdir(cwd);
  try {
    return await body({ home, cwd, stray: () => [home, cwd].filter((d) => existsSync(join(d, ".config"))) });
  } finally {
    process.chdir(savedCwd);
    for (const k of KEYS) {
      if (savedEnv[k] === undefined) delete process.env[k];
      else process.env[k] = savedEnv[k];
    }
    rmSync(home, { recursive: true, force: true });
    rmSync(cwd, { recursive: true, force: true });
  }
}
