// Shell: the HTTP client of hsdd-jira. fetch, the auth header, the retry on 429 and 503, one error class.
import { oneLine } from "./render.mjs";

export class JiraError extends Error {
  constructor(code, message, { status = null, detail = "" } = {}) {
    super(message);
    this.name = "JiraError";
    this.code = code;
    this.status = status;
    this.detail = detail;
  }
}

const MAX_RETRIES = 3;
const MAX_WAIT_MS = 30000;
const BACKOFF_MS = [1000, 2000, 4000];
const TIMEOUT_MS = 60000;
// An upload may be 10 MiB on a slow line.
const UPLOAD_TIMEOUT_MS = 300000;
const MARKDOWN = "text/markdown; charset=utf-8";
const PROXY_HINT = "Check the network. Behind a proxy, set NODE_USE_ENV_PROXY=1 if your Node version supports it.";

const defaultSleep = (ms) => new Promise((r) => setTimeout(r, ms));

// An empty or unparseable Retry-After counts as absent: the default backoff.
const waitMs = (res, attempt) => {
  const header = (res.headers.get("retry-after") ?? "").trim();
  const seconds = header === "" ? NaN : Number(header);
  return Number.isFinite(seconds) && seconds >= 0 ? Math.min(seconds * 1000, MAX_WAIT_MS) : BACKOFF_MS[attempt];
};

const codeOf = (status) =>
  status === 401 ? "credentials-rejected" : status === 403 ? "forbidden" : "http";

const UNSHOWN = "an error body that cannot be shown";

// JIRA's error text, each value on one line and capped (render.mjs, oneLine). Each value parsed from
// JSON is redacted before the cap cuts it: parsing restores a token that the JSON text held escaped
// (an = sign written as a Unicode escape), and a cut token cannot be matched any more. JSON without
// errorMessages or errors is written again without escapes, redacted and cut; only text that is not
// JSON is used as it came. JSON nested too deep to be written again or turned into text gives a fixed text.
const detailOf = (text, redact) => {
  const clean = (v) => oneLine(redact(v));
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return oneLine(text);
  }
  try {
    if (body !== null && typeof body === "object") {
      const messages = Array.isArray(body.errorMessages) ? body.errorMessages.map(clean) : [];
      const fields = body.errors && typeof body.errors === "object"
        ? Object.entries(body.errors).map(([k, v]) => `${clean(k)}: ${clean(v)}`)
        : [];
      const joined = [...messages, ...fields].join("; ");
      if (joined) return joined;
    }
    return clean(JSON.stringify(body));
  } catch {
    return UNSHOWN;
  }
};

// The forms in which an answer may write the = sign of a secret: a JSON escape, an HTML character
// reference and URL encoding, each in both cases.
const EQ_FORMS = ["=", "\\u003d", "\\u003D", "&#61;", "&#x3d;", "&#x3D;", "%3D", "%3d"];

// The code of a failed connection, such as ENOTFOUND or CERT_HAS_EXPIRED; nothing else of the cause.
const causeCode = (e) => {
  const code = e?.cause?.code;
  return typeof code === "string" && /^[A-Z][A-Z0-9_]*$/.test(code) ? code : null;
};
const timedOut = (e) => e?.name === "TimeoutError" || e?.cause?.name === "TimeoutError";

export function createClient(conn, { fetch = globalThis.fetch, sleep = defaultSleep, timeoutSignal = (ms) => AbortSignal.timeout(ms) } = {}) {
  const credential = Buffer.from(`${conn.email}:${conn.token}`).toString("base64");
  const auth = "Basic " + credential;
  const base = new URL(conn.baseUrl);
  const host = base.host;
  // The token reaches no message in any form the wire or a server could hold: as typed, as the base64
  // credential of the header, and as base64 of the token alone. Without its padding, a base64 form also
  // matches when the padding is cut off or escaped. An = sign inside a secret is also tried in each of
  // its escaped forms, for an answer that is cut as raw text.
  const secrets = conn.token
    ? [...new Set([conn.token, credential, Buffer.from(conn.token).toString("base64")]
      .map((s) => s.replace(/=+$/, ""))
      .filter((s) => s !== "")
      .flatMap((s) => EQ_FORMS.map((form) => s.split("=").join(form))))]
    : [];
  const redact = (s) => secrets.reduce((text, secret) => text.split(secret).join("[token]"), String(s));

  const unreachable = (e, timeoutMs) => {
    const code = causeCode(e);
    const why = timedOut(e) ? `: the request timed out after ${timeoutMs / 1000} seconds` : code ? ` (${code})` : "";
    return new JiraError("unreachable", `could not reach JIRA at ${host}${why}. ${PROXY_HINT}`);
  };

  // Each attempt has its own timeout: 60 seconds, 300 for an upload. Redirects are not followed: a
  // redirect is an error that names the status and the host it points to, never the full address.
  async function send(path, init, { retry503 = true, timeoutMs = TIMEOUT_MS } = {}) {
    for (let attempt = 0; ; attempt++) {
      let res;
      try {
        res = await fetch(conn.baseUrl + path, { ...init, redirect: "manual", signal: timeoutSignal(timeoutMs) });
      } catch (e) {
        throw unreachable(e, timeoutMs);
      }
      if ((res.status === 429 || (res.status === 503 && retry503)) && attempt < MAX_RETRIES) {
        await sleep(waitMs(res, attempt));
        continue;
      }
      return res;
    }
  }

  const redirectTarget = (res) => {
    try {
      return new URL(res.headers.get("location") ?? "", base).host || "an address without a host";
    } catch {
      return "an address that cannot be read";
    }
  };

  async function request(path, init, { allow404 = false, retry503 = true, timeoutMs = TIMEOUT_MS } = {}) {
    const res = await send(path, init, { retry503, timeoutMs });
    if (res.status >= 300 && res.status < 400) {
      try { await res.body?.cancel(); } catch { /* the body is not needed */ }
      throw new JiraError("http", `JIRA answered ${res.status}, a redirect to ${redirectTarget(res)}. hsdd-jira does not follow redirects: check the base URL.`, { status: res.status });
    }
    let text;
    try {
      text = await res.text();
    } catch (e) {
      throw unreachable(e, timeoutMs);
    }
    if (res.status === 404 && allow404) return null;
    if (!res.ok) {
      // The whole body is redacted before it is parsed, each parsed value before it is cut, and the
      // detail again at the end.
      const detail = redact(detailOf(redact(text), redact));
      const what = res.status === 401 ? "JIRA rejected the credentials"
        : res.status === 403 ? "JIRA refused the request"
        : `JIRA answered ${res.status}`;
      throw new JiraError(codeOf(res.status), detail ? `${what}: ${detail}` : what, { status: res.status, detail });
    }
    if (text.trim() === "") return null;
    try {
      return JSON.parse(text);
    } catch {
      throw new JiraError("http", `JIRA answered ${res.status} with a body that is not JSON`, {
        status: res.status,
        detail: redact(oneLine(redact(text))),
      });
    }
  }

  const jsonHeaders = { Authorization: auth, Accept: "application/json", "Content-Type": "application/json" };
  // retry503: false for a POST that creates something. A 503 may have been applied, and a retry would duplicate it.
  const withBody = (method) => (path, body, opts = {}) =>
    request(path, { method, headers: jsonHeaders, body: JSON.stringify(body) }, opts);

  return {
    get: (path, opts = {}) => request(path, { method: "GET", headers: jsonHeaders }, opts),
    post: withBody("POST"),
    put: withBody("PUT"),
    // A .md file goes up as Markdown in UTF-8, so JIRA can show it as text; any other file without a
    // type of its own.
    upload: (path, filename, bytes, opts = {}) => {
      const form = new FormData();
      form.append("file", new Blob([bytes], filename.endsWith(".md") ? { type: MARKDOWN } : {}), filename);
      // No Content-Type: fetch sets multipart/form-data with its boundary.
      return request(path, {
        method: "POST",
        headers: { Authorization: auth, Accept: "application/json", "X-Atlassian-Token": "no-check" },
        body: form,
      }, { ...opts, timeoutMs: UPLOAD_TIMEOUT_MS });
    },
  };
}
