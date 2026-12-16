import { test } from "node:test";
import assert from "node:assert/strict";
import { createClient, JiraError } from "../skills/hsdd-jira/scripts/lib/client.mjs";

const conn = { baseUrl: "https://a.atlassian.net", project: "PAY", email: "f@x.com", token: "s3cr3t-tok", tokenFrom: "file" };

const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });

// A fetch stub that answers from a queue and records every call, and a timer that records each
// timeout a request is built with and never fires.
function rig(answers, connection = conn) {
  const calls = [];
  const sleeps = [];
  const timeouts = [];
  const queue = [...answers];
  const fetch = async (url, init) => {
    calls.push({ url, init });
    const next = queue.shift();
    if (next instanceof Error) throw next;
    return next;
  };
  const sleep = async (ms) => { sleeps.push(ms); };
  const timeoutSignal = (ms) => { timeouts.push(ms); return new AbortController().signal; };
  return { calls, sleeps, timeouts, client: createClient(connection, { fetch, sleep, timeoutSignal }) };
}

const failure = async (p) => { try { await p; } catch (e) { return e; } assert.fail("expected a rejection"); };

test("get sends the Basic auth header and JSON headers to baseUrl + path", async () => {
  const { calls, client } = rig([json(200, { ok: 1 })]);
  assert.deepEqual(await client.get("/rest/api/3/myself"), { ok: 1 });
  assert.equal(calls[0].url, "https://a.atlassian.net/rest/api/3/myself");
  const h = calls[0].init.headers;
  assert.equal(h.Authorization, "Basic " + Buffer.from("f@x.com:s3cr3t-tok").toString("base64"));
  assert.equal(h.Accept, "application/json");
  assert.equal(h["Content-Type"], "application/json");
  assert.equal(calls[0].init.method, "GET");
});

test("post and put send a JSON body with the right method", async () => {
  const { calls, client } = rig([json(201, { id: "1" }), json(200, { id: "2" })]);
  await client.post("/rest/api/3/issue", { a: 1 });
  await client.put("/rest/api/3/issue/PAY-1", { b: 2 });
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[0].init.body, JSON.stringify({ a: 1 }));
  assert.equal(calls[1].init.method, "PUT");
  assert.equal(calls[1].init.body, JSON.stringify({ b: 2 }));
});

test("an empty 2xx body resolves to null", async () => {
  const { client } = rig([new Response(null, { status: 204 })]);
  assert.equal(await client.put("/rest/api/3/issue/PAY-1", {}), null);
});

test("an allowed 404 resolves to null, a refused one throws http", async () => {
  const a = rig([json(404, { errorMessages: ["gone"] })]);
  assert.equal(await a.client.get("/rest/api/3/issue/PAY-9", { allow404: true }), null);
  const b = rig([json(404, { errorMessages: ["gone"] })]);
  const e = await failure(b.client.get("/rest/api/3/issue/PAY-9"));
  assert.equal(e.code, "http");
  assert.equal(e.status, 404);
});

test("upload sends multipart with the field file and X-Atlassian-Token", async () => {
  const { calls, client } = rig([json(200, [{ id: "9" }])]);
  await client.upload("/rest/api/3/issue/PAY-1/attachments", "ctx.md", new TextEncoder().encode("hello"));
  const { init } = calls[0];
  assert.equal(init.method, "POST");
  assert.equal(init.headers["X-Atlassian-Token"], "no-check");
  assert.equal(init.headers["Content-Type"], undefined);
  assert.ok(init.body instanceof FormData);
  const file = init.body.get("file");
  assert.equal(file.name, "ctx.md");
  assert.equal(await file.text(), "hello");
  assert.equal(init.headers.Authorization.startsWith("Basic "), true);
});

test("a 429 with Retry-After: 2 sleeps 2000 ms and retries", async () => {
  const { calls, sleeps, client } = rig([json(429, {}, { "retry-after": "2" }), json(200, { ok: 1 })]);
  assert.deepEqual(await client.get("/rest/api/3/myself"), { ok: 1 });
  assert.deepEqual(sleeps, [2000]);
  assert.equal(calls.length, 2);
});

test("Retry-After: 120 is capped at 30000 ms", async () => {
  const { sleeps, client } = rig([json(429, {}, { "retry-after": "120" }), json(200, {})]);
  await client.get("/rest/api/3/myself");
  assert.deepEqual(sleeps, [30000]);
});

test("without Retry-After the waits are 1000, 2000, 4000", async () => {
  const { calls, sleeps, client } = rig([json(503, {}), json(503, {}), json(429, {}), json(200, { ok: 1 })]);
  assert.deepEqual(await client.get("/rest/api/3/myself"), { ok: 1 });
  assert.deepEqual(sleeps, [1000, 2000, 4000]);
  assert.equal(calls.length, 4);
});

test("a fourth 503 throws http with status 503 after four requests", async () => {
  const { calls, sleeps, client } = rig([json(503, {}), json(503, {}), json(503, {}), json(503, {}), json(200, {})]);
  const e = await failure(client.get("/rest/api/3/myself"));
  assert.ok(e instanceof JiraError);
  assert.equal(e.code, "http");
  assert.equal(e.status, 503);
  assert.equal(calls.length, 4);
  assert.deepEqual(sleeps, [1000, 2000, 4000]);
});

test("post with retry503: false does not retry a 503 but still retries a 429", async () => {
  const a = rig([json(503, {}), json(201, { id: "1" })]);
  const e = await failure(a.client.post("/rest/api/3/issue", { a: 1 }, { retry503: false }));
  assert.equal(e.status, 503);
  assert.equal(a.calls.length, 1);
  assert.deepEqual(a.sleeps, []);
  const b = rig([json(429, {}, { "retry-after": "1" }), json(201, { id: "1" })]);
  assert.deepEqual(await b.client.post("/rest/api/3/issue", { a: 1 }, { retry503: false }), { id: "1" });
  assert.deepEqual(b.sleeps, [1000]);
  const c = rig([json(503, {}), json(201, { id: "2" })]);
  assert.deepEqual(await c.client.post("/rest/api/3/search/jql", {}), { id: "2" });
});

test("upload with retry503: false does not retry a 503 but still retries a 429", async () => {
  const path = "/rest/api/3/issue/PAY-1/attachments";
  const bytes = new TextEncoder().encode("hello");
  const a = rig([json(503, {}), json(200, [{ id: "9" }])]);
  const e = await failure(a.client.upload(path, "ctx.md", bytes, { retry503: false }));
  assert.equal(e.status, 503);
  assert.equal(a.calls.length, 1);
  assert.deepEqual(a.sleeps, []);
  const b = rig([json(429, {}, { "retry-after": "1" }), json(200, [{ id: "9" }])]);
  assert.deepEqual(await b.client.upload(path, "ctx.md", bytes, { retry503: false }), [{ id: "9" }]);
  assert.deepEqual(b.sleeps, [1000]);
  assert.equal(b.calls.length, 2);
  assert.equal(await b.calls[1].init.body.get("file").text(), "hello");
});

test("401 throws credentials-rejected and 403 throws forbidden, without retry", async () => {
  const a = rig([json(401, {}), json(200, {})]);
  const e1 = await failure(a.client.get("/rest/api/3/myself"));
  assert.equal(e1.code, "credentials-rejected");
  assert.equal(e1.status, 401);
  assert.equal(a.calls.length, 1);
  const b = rig([json(403, { errorMessages: ["no"] })]);
  const e2 = await failure(b.client.get("/rest/api/3/myself"));
  assert.equal(e2.code, "forbidden");
  assert.equal(e2.status, 403);
});

test("a 400 puts errorMessages and errors into detail", async () => {
  const { client } = rig([json(400, { errorMessages: ["bad"], errors: { summary: "too long" } })]);
  const e = await failure(client.post("/rest/api/3/issue", {}));
  assert.equal(e.code, "http");
  assert.equal(e.status, 400);
  assert.match(e.detail, /summary: too long/);
  assert.match(e.detail, /bad/);
});

test("a non-JSON error body gives its first 200 characters as detail, marked as cut", async () => {
  const { client } = rig([new Response("x".repeat(500), { status: 500 })]);
  const e = await failure(client.get("/rest/api/3/myself"));
  assert.equal(e.detail, `${"x".repeat(200)}...`);
  assert.equal(e.status, 500);
});

test("a rejected fetch throws unreachable naming the host and the proxy switch", async () => {
  const { calls, client } = rig([new TypeError("fetch failed")]);
  const e = await failure(client.get("/rest/api/3/myself"));
  assert.equal(e.code, "unreachable");
  assert.equal(e.status, null);
  assert.match(e.message, /a\.atlassian\.net/);
  assert.match(e.message, /could not reach JIRA/);
  assert.match(e.message, /NODE_USE_ENV_PROXY=1/);
  assert.ok(e.message.includes("Behind a proxy, set NODE_USE_ENV_PROXY=1 if your Node version supports it."));
  assert.doesNotMatch(e.message, /Node 2\d/);
  assert.equal(calls.length, 1);
});

test("no error message or detail contains the token", async () => {
  const echo = json(400, { errorMessages: ["bad token s3cr3t-tok"], errors: { x: "s3cr3t-tok" } });
  const errs = [
    await failure(rig([echo]).client.get("/rest/api/3/x")),
    await failure(rig([new Response("s3cr3t-tok", { status: 500 })]).client.get("/rest/api/3/x")),
    await failure(rig([new TypeError("connect s3cr3t-tok")]).client.get("/rest/api/3/x")),
    await failure(rig([json(401, {})]).client.get("/rest/api/3/x")),
  ];
  for (const e of errs) {
    assert.ok(!e.message.includes("s3cr3t-tok"), e.message);
    assert.ok(!(e.detail ?? "").includes("s3cr3t-tok"), e.detail);
  }
});

// ---------- the whole-branch review ----------

const b64 = (s) => Buffer.from(s).toString("base64");
const CREDENTIAL = b64("f@x.com:s3cr3t-tok");
const TOKEN_B64 = b64("s3cr3t-tok");
const leaks = (e) => [e.message, e.detail ?? ""].join("\n");
const assertNoSecret = (e) => {
  for (const secret of ["s3cr3t-tok", CREDENTIAL, CREDENTIAL.replace(/=+$/, ""), TOKEN_B64.replace(/=+$/, "")]) {
    assert.ok(!leaks(e).includes(secret), `${secret} in ${leaks(e)}`);
  }
};

test("a server that echoes the Authorization header does not put the credential into the error", async () => {
  const echo = `POST /rest/api/3/issue HTTP/1.1\nAuthorization: Basic ${CREDENTIAL}\nAccept: application/json\n`;
  const plain = await failure(rig([new Response(echo, { status: 400 })]).client.post("/rest/api/3/issue", {}));
  assert.equal(plain.code, "http");
  assertNoSecret(plain);
  assert.match(plain.message, /\[token\]/);
  const asJson = await failure(rig([json(400, { errorMessages: [`bad header Basic ${CREDENTIAL}`], errors: { token: TOKEN_B64 } })]).client.get("/x"));
  assertNoSecret(asJson);
  const unpadded = await failure(rig([new Response(`Basic ${CREDENTIAL.replace(/=+$/, "")}`, { status: 400 })]).client.get("/x"));
  assertNoSecret(unpadded);
});

test("a token that straddles the cut of the detail leaks no part of itself", async () => {
  // The detail is cut at 200 characters; before this fix it was cut at 300.
  const cuts = [...Array.from({ length: 16 }, (_, i) => 185 + i), ...Array.from({ length: 16 }, (_, i) => 285 + i)];
  for (const at of cuts) {
    const body = `${"x".repeat(at)}s3cr3t-tok${"y".repeat(400)}`;
    const e = await failure(rig([new Response(body, { status: 500 })]).client.get("/x"));
    assert.ok(!e.detail.includes("s3cr3"), `cut at ${at}: ${e.detail}`);
    assert.ok(!e.message.includes("s3cr3"), `cut at ${at}`);
  }
  const credential = `${"x".repeat(190)}${CREDENTIAL}`;
  const c = await failure(rig([new Response(credential, { status: 500 })]).client.get("/x"));
  assert.ok(!c.detail.includes(CREDENTIAL.slice(0, 8)), c.detail);
});

// An obviously fake token with an = sign inside, as real tokens may have, and an email that gives the
// credential base64 padding. The encoder of escapedJson writes each = sign as a Unicode escape, as some JSON libraries do.
const EQ = { ...conn, email: "fx@x.com", token: "NOT-A-REAL-SECRET-0123456789=ABCDEF01" };
const EQ_CREDENTIAL = b64(`${EQ.email}:${EQ.token}`);
const escapedJson = (status, value) =>
  new Response(JSON.stringify(value).replace(/=/g, "\\u003d"), { status, headers: { "content-type": "application/json" } });
// Every run of six characters of a secret: a message that holds none of them holds no part of it longer than five.
const sixes = (s) => Array.from({ length: s.length - 5 }, (_, i) => s.slice(i, i + 6));
const assertNoPartOf = (e, ...secrets) => {
  for (const secret of secrets) {
    for (const part of sixes(secret)) assert.ok(!leaks(e).includes(part), `"${part}" of a secret in ${leaks(e)}`);
  }
};

test("a JSON error value with escaped = signs leaks no part of the token or the credential, wherever the cut falls", async () => {
  assert.match(EQ.token, /.=./);
  assert.match(EQ_CREDENTIAL, /=$/);
  // Each value is over 200 characters, and the secret straddles the cut at 200 for most offsets.
  for (let at = 130; at < 200; at++) {
    const value = (secret) => `${"x".repeat(at)}${secret}${"y".repeat(300)}`;
    const body = { errorMessages: [value(EQ.token)], errors: { [value(EQ.token)]: value(EQ_CREDENTIAL) } };
    const e = await failure(rig([escapedJson(400, body)], EQ).client.get("/x"));
    assert.equal(e.code, "http");
    assertNoPartOf(e, EQ.token, EQ_CREDENTIAL);
  }
});

test("a JSON error body without errorMessages or errors leaks no escaped token either", async () => {
  const e = await failure(rig([escapedJson(502, { message: `gateway saw ${EQ.token} and ${EQ_CREDENTIAL}` })], EQ).client.get("/x"));
  assert.equal(e.status, 502);
  assertNoPartOf(e, EQ.token, EQ_CREDENTIAL);
  assert.match(e.detail, /gateway saw \[token\] and \[token\]/);
});

// ---------- round 2 of the fixes after the live run ----------

// The = sign of a secret as JSON, HTML and a URL write it, with the case variants of each.
const EQ_FORMS = ["\\u003d", "\\u003D", "&#61;", "&#x3d;", "&#x3D;", "%3D", "%3d"];

// The runs of six characters of the token as typed hold every part of an escaped form but the escape
// itself, which an escaped base64 padding next to "[token]" may show without leaking anything.
test("an error body that does not parse leaks no escaped form of the token, wherever the cut falls", async () => {
  for (const form of EQ_FORMS) {
    const token = EQ.token.replace("=", form);
    const credential = EQ_CREDENTIAL.replace(/=/g, form);
    for (let at = 160; at < 200; at += 3) {
      // JSON cut off in the middle, so it does not parse and is cut as raw text.
      const truncated = `{"errorMessages":["${"x".repeat(at)}${token} and ${credential}${"y".repeat(300)}`;
      const t = await failure(rig([new Response(truncated, { status: 400 })], EQ).client.get("/x"));
      assert.equal(t.code, "http");
      assertNoPartOf(t, EQ.token, EQ_CREDENTIAL);
      assert.ok(!leaks(t).includes(token), form);
    }
    const html = `<html><body><p>Bad request for ${token}</p><pre>Authorization: Basic ${credential}</pre></body></html>`;
    const h = await failure(rig([new Response(html, { status: 502, headers: { "content-type": "text/html" } })], EQ).client.get("/x"));
    assert.equal(h.status, 502);
    assertNoPartOf(h, EQ.token, EQ_CREDENTIAL);
    assert.ok(!leaks(h).includes(token), form);
    assert.match(h.detail, /Bad request for \[token\]/, form);
  }
});

test("an error body nested too deep to be shown is still a JiraError with the status", async () => {
  const deep = (n) => `${"[".repeat(n)}${"]".repeat(n)}`;
  // JSON.parse takes both; JSON.stringify fails on the first and String() on the value of the second.
  for (const body of [deep(10000), `{"errorMessages":[${deep(5000)}]}`, `{"errors":{"summary":${deep(5000)}}}`]) {
    const e = await failure(rig([new Response(body, { status: 400, headers: { "content-type": "application/json" } })]).client.get("/x"));
    assert.ok(e instanceof JiraError, String(e));
    assert.equal(e.code, "http");
    assert.equal(e.status, 400);
    assert.equal(e.detail, "an error body that cannot be shown");
    assert.equal(e.message, "JIRA answered 400: an error body that cannot be shown");
  }
});

test("a client built without a timer gives each request an AbortSignal of its own", async () => {
  const seen = [];
  const fetch = async (url, init) => { seen.push(init.signal); return json(200, {}); };
  const client = createClient(conn, { fetch, sleep: async () => {} });
  await client.get("/a");
  await client.upload("/b", "f.md", new TextEncoder().encode("x"));
  assert.equal(seen.length, 2);
  for (const signal of seen) {
    assert.ok(signal instanceof AbortSignal);
    assert.equal(signal.aborted, false);
  }
  assert.notEqual(seen[0], seen[1]);
});

test("JIRA's error text reaches a message on one line, without control characters, each value capped at 200", async () => {
  const nasty = "bad\u001b[31m red\nsecond line\tand a tab\u0007\u202e";
  const e = await failure(rig([json(400, { errorMessages: [nasty, "z".repeat(300)], errors: { summary: "w".repeat(300) } })]).client.get("/x"));
  assert.ok(!/[\u0000-\u001f\u007f-\u009f\u202e]/.test(e.message), JSON.stringify(e.message));
  assert.ok(e.message.includes("bad [31m red second line and a tab"), e.message);
  assert.ok(e.message.includes(`${"z".repeat(200)}...`));
  assert.ok(!e.message.includes("z".repeat(201)));
  assert.ok(e.message.includes(`summary: ${"w".repeat(200)}...`), e.message);
  assert.ok(!e.message.includes("w".repeat(201)));
  const text = await failure(rig([new Response("one\r\ntwo", { status: 502 })]).client.get("/x"));
  assert.equal(text.detail, "one two");
});

test("an empty or unparseable Retry-After counts as absent: the default backoff", async () => {
  for (const header of ["", "  ", "soon"]) {
    const { sleeps, client } = rig([json(429, {}, { "retry-after": header }), json(200, { ok: 1 })]);
    assert.deepEqual(await client.get("/rest/api/3/myself"), { ok: 1 });
    assert.deepEqual(sleeps, [1000], `"${header}"`);
  }
});

test("an answer whose body cannot be read is unreachable, like a failed fetch", async () => {
  const broken = new Response("x", { status: 200 });
  broken.text = async () => { throw new TypeError("terminated"); };
  const e = await failure(rig([broken]).client.get("/rest/api/3/myself"));
  assert.ok(e instanceof JiraError);
  assert.equal(e.code, "unreachable");
  assert.match(e.message, /could not reach JIRA at a\.atlassian\.net/);
});

test("every request has a timeout, a timeout is unreachable and says so, and redirects are not followed", async () => {
  const { calls, client } = rig([json(200, {}), json(200, {}), json(200, [{ id: "1" }])]);
  await client.get("/a");
  await client.post("/b", {});
  await client.upload("/c", "f.md", new TextEncoder().encode("x"));
  for (const { init } of calls) {
    assert.ok(init.signal instanceof AbortSignal);
    assert.equal(init.redirect, "manual");
  }
  const timeout = new DOMException("The operation was aborted due to timeout", "TimeoutError");
  const e = await failure(rig([timeout]).client.get("/a"));
  assert.equal(e.code, "unreachable");
  assert.match(e.message, /a\.atlassian\.net/);
  assert.match(e.message, /timed out/);
  const slow = new Response("x", { status: 200 });
  slow.text = async () => { throw timeout; };
  const body = await failure(rig([slow]).client.get("/a"));
  assert.equal(body.code, "unreachable");
  assert.match(body.message, /timed out/);
});

test("an upload is bounded at 300 seconds and every other request at 60, and a timeout names its own bound", async () => {
  const { timeouts, client } = rig([json(200, {}), json(201, {}), json(200, {}), json(200, [{ id: "1" }]), json(200, {})]);
  await client.get("/a");
  await client.post("/b", {});
  await client.put("/c", {});
  await client.upload("/d", "f.md", new TextEncoder().encode("x"));
  await client.get("/e");
  assert.deepEqual(timeouts, [60000, 60000, 60000, 300000, 60000]);
  const timeout = new DOMException("The operation was aborted due to timeout", "TimeoutError");
  const upload = await failure(rig([timeout]).client.upload("/d", "f.md", new TextEncoder().encode("x")));
  assert.equal(upload.code, "unreachable");
  assert.match(upload.message, /timed out after 300 seconds/);
  const get = await failure(rig([timeout]).client.get("/a"));
  assert.match(get.message, /timed out after 60 seconds/);
  // The retry of an upload gets its own 300 seconds.
  const retried = rig([json(429, {}, { "retry-after": "1" }), json(200, [{ id: "1" }])]);
  await retried.client.upload("/d", "f.md", new TextEncoder().encode("x"));
  assert.deepEqual(retried.timeouts, [300000, 300000]);
});

test("a 3xx answer is an http error that names the status and the target host only", async () => {
  const to = (location) => new Response(null, { status: 302, headers: location ? { location } : {} });
  const e = await failure(rig([to("https://login.example.com/sso?ticket=abc123#frag")]).client.get("/rest/api/3/myself"));
  assert.equal(e.code, "http");
  assert.equal(e.status, 302);
  assert.match(e.message, /302/);
  assert.match(e.message, /login\.example\.com/);
  for (const part of ["sso", "ticket", "abc123", "frag"]) assert.ok(!e.message.includes(part), part);
  const relative = await failure(rig([to("/other/path?q=1")]).client.get("/x"));
  assert.match(relative.message, /a\.atlassian\.net/);
  assert.ok(!relative.message.includes("q=1"));
  const none = await failure(rig([to(null)]).client.get("/x"));
  assert.equal(none.code, "http");
  assert.match(none.message, /302/);
});

test("an unreachable message names the cause's code and nothing else of the cause", async () => {
  const cause = Object.assign(new Error("getaddrinfo ENOTFOUND a.atlassian.net s3cr3t-tok"), { code: "ENOTFOUND", hostname: "a.atlassian.net" });
  const e = await failure(rig([new TypeError("fetch failed", { cause })]).client.get("/x"));
  assert.equal(e.code, "unreachable");
  assert.match(e.message, /\(ENOTFOUND\)/);
  assert.ok(!e.message.includes("getaddrinfo"));
  const cert = await failure(rig([new TypeError("fetch failed", { cause: { code: "CERT_HAS_EXPIRED" } })]).client.get("/x"));
  assert.match(cert.message, /CERT_HAS_EXPIRED/);
  const odd = await failure(rig([new TypeError("fetch failed", { cause: { code: "bad code\nwith a line" } })]).client.get("/x"));
  assert.ok(!odd.message.includes("bad code"), odd.message);
});
