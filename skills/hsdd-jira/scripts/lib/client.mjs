// Shell: the HTTP client of hsdd-jira. fetch, the auth header, the retry on 429 and 503, one error class.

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

const defaultSleep = (ms) => new Promise((r) => setTimeout(r, ms));

const waitMs = (res, attempt) => {
  const seconds = Number(res.headers.get("retry-after"));
  return res.headers.get("retry-after") !== null && Number.isFinite(seconds) && seconds >= 0
    ? Math.min(seconds * 1000, MAX_WAIT_MS)
    : BACKOFF_MS[attempt];
};

const codeOf = (status) =>
  status === 401 ? "credentials-rejected" : status === 403 ? "forbidden" : "http";

const detailOf = (text) => {
  try {
    const body = JSON.parse(text);
    if (body !== null && typeof body === "object") {
      const messages = Array.isArray(body.errorMessages) ? body.errorMessages.map(String) : [];
      const fields = body.errors && typeof body.errors === "object"
        ? Object.entries(body.errors).map(([k, v]) => `${k}: ${v}`)
        : [];
      const joined = [...messages, ...fields].join("; ");
      if (joined) return joined;
    }
  } catch { /* not JSON: fall through to the raw text */ }
  return text.slice(0, 300);
};

export function createClient(conn, { fetch = globalThis.fetch, sleep = defaultSleep } = {}) {
  const auth = "Basic " + Buffer.from(`${conn.email}:${conn.token}`).toString("base64");
  const host = new URL(conn.baseUrl).host;
  // The token reaches no message: a server or runtime that echoes it is redacted here.
  const redact = (s) => (conn.token ? String(s).split(conn.token).join("[token]") : String(s));

  async function send(path, init, { retry503 = true } = {}) {
    for (let attempt = 0; ; attempt++) {
      let res;
      try {
        res = await fetch(conn.baseUrl + path, init);
      } catch {
        throw new JiraError(
          "unreachable",
          `could not reach JIRA at ${host}. Check the network. Behind a proxy, set NODE_USE_ENV_PROXY=1 if your Node version supports it.`,
        );
      }
      if ((res.status === 429 || (res.status === 503 && retry503)) && attempt < MAX_RETRIES) {
        await sleep(waitMs(res, attempt));
        continue;
      }
      return res;
    }
  }

  async function request(path, init, { allow404 = false, retry503 = true } = {}) {
    const res = await send(path, init, { retry503 });
    const text = await res.text();
    if (res.status === 404 && allow404) return null;
    if (!res.ok) {
      const detail = redact(detailOf(text));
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
        detail: redact(text.slice(0, 300)),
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
    upload: (path, filename, bytes, opts = {}) => {
      const form = new FormData();
      form.append("file", new Blob([bytes]), filename);
      // No Content-Type: fetch sets multipart/form-data with its boundary.
      return request(path, {
        method: "POST",
        headers: { Authorization: auth, Accept: "application/json", "X-Atlassian-Token": "no-check" },
        body: form,
      }, opts);
    },
  };
}
