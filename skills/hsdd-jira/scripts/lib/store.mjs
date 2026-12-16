// The files of hsdd-jira (config, sidecar, credentials) and the pure rules
// that decide whether a connection is configured and where a token may go.
import {
  chmodSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync,
} from "node:fs";
import { homedir as osHomedir } from "node:os";
import { dirname, isAbsolute, join, posix, win32 } from "node:path";
import { oneLine } from "./render.mjs";

export const CONFIG_PATH = "hsdd/jira/config.json";
export const SIDECAR_PATH = "hsdd/jira/tickets.json";
export const DEFAULTS = Object.freeze({
  epicType: "Epic",
  storyType: "Story",
  linkType: "Blocks",
  labels: [],
  contextDir: "hsdd-context",
  extraFields: { epic: {}, story: {} },
});

const CONFIG_KEYS = new Set(["baseUrl", "project", ...Object.keys(DEFAULTS)]);
const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

// A JIRA project key: letters, digits and underscore, starting with a letter.
export const PROJECT_KEY = /^[A-Za-z][A-Za-z0-9_]*$/;
export const PROJECT_KEY_RULE = "a JIRA project key is letters, digits and underscore, starting with a letter";

const stop = (code, message) => ({ error: { code, message } });
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

// A directory inside the repository: relative on every system, with no ".." segment.
const insideRepository = (dir) =>
  !posix.isAbsolute(dir) && !win32.isAbsolute(dir) && !dir.split(/[\\/]/).includes("..");

// Writes `text` to a temporary file beside `path`, then renames it over `path`. When a step fails,
// the temporary file is removed before the error goes on, so no copy stays behind.
function replaceFile(path, text, mode) {
  const tmp = `${path}.${process.pid}.tmp`;
  try {
    writeFileSync(tmp, text, mode === undefined ? undefined : { mode });
    if (mode !== undefined) chmodSync(tmp, mode);
    renameSync(tmp, path);
  } catch (e) {
    try { rmSync(tmp, { force: true }); } catch { /* the first error is the one reported */ }
    throw e;
  }
}
const defaults = () => ({
  ...DEFAULTS,
  labels: [],
  extraFields: { epic: {}, story: {} },
});

// ---------- config ----------

function validateConfig(file) {
  if (!isObject(file)) return "it must hold a JSON object";
  const unknown = Object.keys(file).find((k) => !CONFIG_KEYS.has(k));
  if (unknown !== undefined) {
    return `unknown key "${unknown}"; allowed keys are ${[...CONFIG_KEYS].join(", ")}`;
  }
  for (const k of ["baseUrl", "project", "epicType", "storyType", "linkType", "contextDir"]) {
    if (k in file && typeof file[k] !== "string") return `"${k}" must be a string`;
  }
  if ("project" in file && !PROJECT_KEY.test(file.project)) {
    return `"project" is "${oneLine(file.project)}", which is not a JIRA project key: ${PROJECT_KEY_RULE}`;
  }
  if ("contextDir" in file && !insideRepository(file.contextDir)) {
    return `"contextDir" must be a relative path inside the repository, without "..": "${oneLine(file.contextDir)}" is not`;
  }
  if ("labels" in file && !(Array.isArray(file.labels) && file.labels.every((l) => typeof l === "string"))) {
    return `"labels" must be an array of strings`;
  }
  if ("extraFields" in file) {
    const ef = file.extraFields;
    if (!isObject(ef)) return `"extraFields" must be an object`;
    const bad = Object.keys(ef).find((k) => k !== "epic" && k !== "story");
    if (bad !== undefined) return `"extraFields" has unknown key "${bad}"; allowed keys are epic, story`;
    for (const k of Object.keys(ef)) {
      if (!isObject(ef[k])) return `"extraFields.${k}" must be an object`;
    }
  }
  return null;
}

// The parsed and validated file, or a Stop. Shared by readConfig and writeConfig.
function loadConfigFile(path) {
  let file;
  try {
    file = JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    return stop("config-invalid", `${CONFIG_PATH} is not valid JSON: ${e.message}`);
  }
  const problem = validateConfig(file);
  return problem ? stop("config-invalid", `${CONFIG_PATH}: ${problem}.`) : { file };
}

export function readConfig(root) {
  const path = join(root, CONFIG_PATH);
  if (!existsSync(path)) return { config: defaults() };
  const loaded = loadConfigFile(path);
  if (loaded.error) return loaded;
  const { file } = loaded;
  const base = defaults();
  return {
    config: {
      ...base,
      ...file,
      extraFields: { ...base.extraFields, ...(file.extraFields ?? {}) },
    },
  };
}

// Sets baseUrl and project, keeps every other key. Returns the names of the
// keys that changed; writes only when there is one.
export function writeConfig(root, { baseUrl, project }) {
  const path = join(root, CONFIG_PATH);
  let current = {};
  if (existsSync(path)) {
    const loaded = loadConfigFile(path);
    if (loaded.error) throw Object.assign(new Error(loaded.error.message), { code: loaded.error.code });
    current = loaded.file;
  }
  const next = { ...current, baseUrl, project };
  const changed = ["baseUrl", "project"].filter((k) => current[k] !== next[k]);
  if (changed.length === 0) return [];
  mkdirSync(dirname(path), { recursive: true });
  replaceFile(path, `${JSON.stringify(next, null, 2)}\n`);
  return changed;
}

// ---------- sidecar ----------

export const emptySidecar = () => ({
  version: 1,
  baseUrl: "",
  project: "",
  currentEpic: null,
  epics: {},
  phases: {},
  links: [],
  pending: null,
});

const SIDECAR_VERSION = 1;

// What is wrong with a parsed sidecar file, or null. Its version and the types of its containers.
function sidecarProblem(file) {
  if (!isObject(file)) return "it must hold a JSON object";
  if (!("version" in file)) return `it has no version; this script knows version ${SIDECAR_VERSION}`;
  if (file.version !== SIDECAR_VERSION) {
    return `it has version ${JSON.stringify(file.version)}, which this script does not know; it knows version ${SIDECAR_VERSION}`;
  }
  for (const k of ["epics", "phases"]) if (k in file && !isObject(file[k])) return `"${k}" must be an object`;
  if ("links" in file && !Array.isArray(file.links)) return `"links" must be an array`;
  return null;
}

// The sidecar, or the empty one when there is no file. Invalid JSON throws the parser's SyntaxError; a
// version this script does not know, or a container of the wrong type, throws code "sidecar-invalid".
export function readSidecar(root) {
  const path = join(root, SIDECAR_PATH);
  if (!existsSync(path)) return emptySidecar();
  const file = JSON.parse(readFileSync(path, "utf8"));
  const problem = sidecarProblem(file);
  if (problem) throw Object.assign(new Error(`${SIDECAR_PATH}: ${problem}.`), { code: "sidecar-invalid" });
  return { ...emptySidecar(), ...file };
}

export function writeSidecar(root, sidecar) {
  const path = join(root, SIDECAR_PATH);
  mkdirSync(dirname(path), { recursive: true });
  replaceFile(path, `${JSON.stringify(sidecar, null, 2)}\n`);
}

// ---------- credentials ----------

const nonEmpty = (v) => (typeof v === "string" && v !== "" ? v : null);

// Always an absolute path, or an error with code "credentials-path": a relative
// path would put the token inside whatever directory the operator runs from.
// `homedir` is the operating system's home directory, injected by tests.
export function credentialsPath(env, homedir = osHomedir) {
  const xdg = nonEmpty(env.XDG_CONFIG_HOME);
  let base = xdg;
  if (base === null) {
    // A throwing os.homedir() is the same as no home.
    const osHome = () => { try { return nonEmpty(homedir()); } catch { return null; } };
    const home = nonEmpty(env.HOME) ?? nonEmpty(env.USERPROFILE) ?? osHome();
    base = home === null ? null : join(home, ".config");
  }
  if (base === null || !isAbsolute(base)) {
    throw Object.assign(
      new Error(
        "the credentials file has no absolute location: the home directory could not be found, or XDG_CONFIG_HOME is not an absolute path. Set HOME or XDG_CONFIG_HOME to an absolute directory.",
      ),
      { code: "credentials-path" },
    );
  }
  return join(base, "hsdd", "jira-credentials.json");
}

export function readCredentials(env, homedir = osHomedir) {
  const path = credentialsPath(env, homedir);
  if (!existsSync(path)) return null;
  try {
    const { baseUrl, email, token } = JSON.parse(readFileSync(path, "utf8"));
    return { baseUrl, email, token };
  } catch {
    return null;
  }
}

export function writeCredentials(env, creds, homedir = osHomedir) {
  const path = credentialsPath(env, homedir);
  const dir = dirname(path);
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  chmodSync(dir, 0o700);
  const { baseUrl, email, token } = creds;
  // A new file created with mode 600, then renamed over the target: the token
  // is never in a file that another user can read, and no temporary copy stays.
  replaceFile(path, `${JSON.stringify({ baseUrl, email, token }, null, 2)}\n`, 0o600);
}

// ---------- connection rules (pure) ----------

// Trimmed, no trailing slash, https or a loopback http host. Null otherwise. The scheme and the host
// are in lower case and a default port is dropped, so two spellings of one site are one string; the
// path is kept as written.
export function normalizeBaseUrl(text) {
  if (typeof text !== "string") return null;
  const trimmed = text.trim().replace(/\/+$/, "");
  let url;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.username || url.password || url.search || url.hash) return null;
  if (trimmed.includes("?") || trimmed.includes("#")) return null;
  const allowed = url.protocol === "https:" || (url.protocol === "http:" && LOOPBACK_HOSTS.has(url.hostname));
  if (!allowed) return null;
  const authority = /^[a-z][a-z0-9+.-]*:\/\/[^/]*/i.exec(trimmed);
  return authority ? `${url.protocol}//${url.host}${trimmed.slice(authority[0].length)}` : null;
}

const present = (v) => (typeof v === "string" && v.trim() !== "" ? v.trim() : null);

export function resolveConnection(config, creds, env) {
  const rawBase =
    present(env.JIRA_BASE_URL) ?? present(config?.baseUrl) ?? present(creds?.baseUrl);
  const project = present(config?.project);
  const email = present(env.JIRA_EMAIL) ?? present(creds?.email);
  const envToken = present(env.JIRA_API_TOKEN);
  const fileToken = present(creds?.token);
  const token = envToken ?? fileToken;
  const tokenFrom = envToken ? "env" : fileToken ? "file" : null;

  let baseUrl = null;
  if (rawBase !== null) {
    baseUrl = normalizeBaseUrl(rawBase);
    if (baseUrl === null) {
      return stop(
        "base-url-invalid",
        `The base URL "${rawBase}" is not allowed. Use https, or http only for localhost, 127.0.0.1 or [::1].`,
      );
    }
  }

  if (tokenFrom === "file" && baseUrl !== null) {
    const host = new URL(baseUrl).host;
    if (!present(creds?.baseUrl)) {
      return stop(
        "credentials-host-mismatch",
        `The stored token is not tied to a host: the credentials file names none. Run login again for ${host}, or set JIRA_API_TOKEN.`,
      );
    }
    const stored = normalizeBaseUrl(creds.baseUrl);
    const storedHost = stored ? new URL(stored).host : creds.baseUrl;
    if (storedHost !== host) {
      return stop(
        "credentials-host-mismatch",
        `The stored token belongs to ${storedHost}, but the base URL is on ${host}. Run login for ${host}, or set JIRA_API_TOKEN.`,
      );
    }
  }

  const values = { baseUrl, project, email, token };
  const missing = ["baseUrl", "project", "email", "token"].filter((k) => values[k] === null);
  if (missing.length > 0) return { missing };
  return { conn: { baseUrl, project, email, token, tokenFrom } };
}
