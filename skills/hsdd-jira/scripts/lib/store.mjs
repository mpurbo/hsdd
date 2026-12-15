// The files of hsdd-jira (config, sidecar, credentials) and the pure rules
// that decide whether a connection is configured and where a token may go.
import {
  chmodSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync,
} from "node:fs";
import { homedir as osHomedir } from "node:os";
import { dirname, isAbsolute, join } from "node:path";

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

const stop = (code, message) => ({ error: { code, message } });
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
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
  writeFileSync(path, `${JSON.stringify(next, null, 2)}\n`);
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

export function readSidecar(root) {
  const path = join(root, SIDECAR_PATH);
  if (!existsSync(path)) return emptySidecar();
  return { ...emptySidecar(), ...JSON.parse(readFileSync(path, "utf8")) };
}

export function writeSidecar(root, sidecar) {
  const path = join(root, SIDECAR_PATH);
  mkdirSync(dirname(path), { recursive: true });
  const tmp = `${path}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(sidecar, null, 2)}\n`);
  renameSync(tmp, path);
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
  // is never in a file that another user can read.
  const tmp = `${path}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify({ baseUrl, email, token }, null, 2)}\n`, { mode: 0o600 });
  chmodSync(tmp, 0o600);
  renameSync(tmp, path);
}

// ---------- connection rules (pure) ----------

// Trimmed, no trailing slash, https or a loopback http host. Null otherwise.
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
  if (url.protocol === "https:") return trimmed;
  if (url.protocol === "http:" && LOOPBACK_HOSTS.has(url.hostname)) return trimmed;
  return null;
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
