import { test } from "node:test";
import assert from "node:assert/strict";
import { createClient, JiraError } from "../skills/hsdd-jira/scripts/lib/client.mjs";

const conn = { baseUrl: "https://a.atlassian.net", project: "PAY", email: "f@x.com", token: "s3cr3t-tok", tokenFrom: "file" };

const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });

// A fetch stub that answers from a queue and records every call.
function rig(answers) {
  const calls = [];
  const sleeps = [];
  const queue = [...answers];
  const fetch = async (url, init) => {
    calls.push({ url, init });
    const next = queue.shift();
    if (next instanceof Error) throw next;
    return next;
  };
  const sleep = async (ms) => { sleeps.push(ms); };
  return { calls, sleeps, client: createClient(conn, { fetch, sleep }) };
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

test("a non-JSON error body gives the first 300 characters as detail", async () => {
  const { client } = rig([new Response("x".repeat(500), { status: 500 })]);
  const e = await failure(client.get("/rest/api/3/myself"));
  assert.equal(e.detail, "x".repeat(300));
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
