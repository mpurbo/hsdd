// A small git repository for the atlas tests: a copy of test/fixtures/tree
// committed on `main`, with verification documents placed on `main`, on a
// branch `work`, or only in the working tree. Callers remove `top` when done.
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const TREE = fileURLToPath(new URL("../fixtures/tree", import.meta.url));

// The state every atlas test uses unless it says otherwise. With it,
// acme.api.3 waits on OQ1 (open) and acme.web.console.3 is planned.
export const STATE = {
  onMain: ["acme.api.1", "acme.api.2", "acme.web.console.1"],
  started: ["acme.web.console.2"],
};

// Own identity on the command line; no global or system configuration.
const git = (cwd, ...args) =>
  execFileSync(
    "git",
    ["-c", "user.name=test", "-c", "user.email=test@example.invalid",
      "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", ...args],
    {
      cwd,
      encoding: "utf8",
      env: {
        PATH: process.env.PATH,
        HOME: tmpdir(),
        GIT_CONFIG_GLOBAL: "/dev/null",
        GIT_CONFIG_NOSYSTEM: "1",
      },
    },
  ).trim();

const put = (root, rel, content) => {
  const full = join(root, rel);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
};

const verification = (id) => `# Verification: ${id}\n\n- **Phase:** ${id}\n- **Result:** pass\n`;

const commitVerification = (top, subdir, ids, message) => {
  for (const id of ids) put(join(top, subdir), `hsdd/verify/${id}.verification.md`, verification(id));
  git(top, "add", "-A");
  git(top, "commit", "-m", message);
};

export const atlasRepo = ({ onMain = [], offMain = [], started = [], originOnly = false, subdir = "" } = {}) => {
  const top = mkdtempSync(join(tmpdir(), "atlas-"));
  const root = join(top, subdir);
  git(top, "init", "-q", "-b", "main");
  mkdirSync(root, { recursive: true });
  cpSync(TREE, root, { recursive: true });
  git(top, "add", "-A");
  git(top, "commit", "-q", "-m", "tree");
  if (onMain.length) commitVerification(top, subdir, onMain, "verified on main");
  if (offMain.length) {
    git(top, "checkout", "-q", "-b", "work");
    commitVerification(top, subdir, offMain, "verified on work");
  }
  for (const id of started) put(root, `hsdd-context/${id}.md`, `# Context for ${id}\n`);
  if (originOnly) {
    git(top, "update-ref", "refs/remotes/origin/main", git(top, "rev-parse", "main"));
    git(top, "checkout", "-q", "--detach");
    git(top, "branch", "-q", "-D", "main");
  }
  return { root, top };
};

export const dropRepo = ({ top }) => rmSync(top, { recursive: true, force: true });
