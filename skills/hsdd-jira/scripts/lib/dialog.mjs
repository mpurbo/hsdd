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

// A cancel is the dialog's own cancel: error -128 from osascript, status 1 from zenity. Any other
// failure means the dialog could not open; its why names the status or the error number only and
// never quotes the dialog's output, which may hold what was typed.
function failure(platform, cmd, result) {
  const cancelled = platform === "darwin" ? /\(-128\)/.test(String(result.stderr ?? "")) : result.status === 1;
  if (cancelled) return { reason: "cancelled", why: "the dialog was closed without an answer" };
  const number = platform === "darwin" ? /\((-\d+)\)/.exec(String(result.stderr ?? ""))?.[1] : undefined;
  if (number !== undefined) return unavailable(`${cmd} failed with error ${number}`);
  if (result.status === null) return unavailable(`${cmd} was stopped${result.signal ? ` by ${result.signal}` : ""}`);
  return unavailable(`${cmd} exited with status ${result.status}`);
}

export function askToken({ platform = process.platform, env = process.env, run = spawnSync } = {}) {
  const c = command(platform, env);
  if (c.reason) return c;
  const result = run(c.cmd, c.args, { encoding: "utf8" });
  if (result.error) return unavailable(`${c.cmd} could not run: ${result.error.code ?? result.error.message}`);
  if (result.status !== 0) return failure(platform, c.cmd, result);
  const token = String(result.stdout ?? "").trim();
  return token === "" ? { reason: "empty", why: "the answer was blank" } : { token };
}
