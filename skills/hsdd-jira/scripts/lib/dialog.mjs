// Shell: the native dialog that takes the API token, so an agent never prompts on a terminal.
import { spawnSync } from "node:child_process";

const TITLE = "hsdd-jira";
const PROMPT = "Paste the JIRA API token. It is stored in your home directory, mode 600.";

const MAC_SCRIPT = [
  `display dialog "${PROMPT}" default answer "" with hidden answer with title "${TITLE}" buttons {"Cancel", "OK"} default button "OK"`,
  "text returned of result",
];

const unavailable = (why) => ({ reason: "unavailable", why });

function command(platform, env) {
  if (platform === "darwin") {
    return { cmd: "osascript", args: MAC_SCRIPT.flatMap((line) => ["-e", line]) };
  }
  if (platform === "win32") return unavailable("no token dialog exists for Windows");
  if (!env.DISPLAY && !env.WAYLAND_DISPLAY) return unavailable("no display is set");
  return { cmd: "zenity", args: ["--password", `--title=${TITLE}`] };
}

export function askToken({ platform = process.platform, env = process.env, run = spawnSync } = {}) {
  const c = command(platform, env);
  if (c.reason) return c;
  const result = run(c.cmd, c.args, { encoding: "utf8" });
  if (result.error) return unavailable(`${c.cmd} could not run: ${result.error.code ?? result.error.message}`);
  if (result.status !== 0) return { reason: "cancelled", why: "the dialog was closed without an answer" };
  const token = String(result.stdout ?? "").trim();
  return token === "" ? { reason: "empty", why: "the answer was blank" } : { token };
}
