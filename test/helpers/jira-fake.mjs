// An in-process JIRA Cloud on node:http, written from Atlassian's OpenAPI file (REST v3), not from a live site.
// It answers the endpoints of skills/hsdd-jira/scripts/lib/api.mjs and nothing more, plus DELETE of an issue.
// Where the OpenAPI file left a shape open, the choice is marked ASSUMED, and the live probe corrects it.
import http from "node:http";

const STANDARD_FIELDS = [
  { id: "project", name: "Project", required: true },
  { id: "issuetype", name: "Issue Type", required: true },
  { id: "summary", name: "Summary", required: true },
  { id: "description", name: "Description", required: false },
  { id: "labels", name: "Labels", required: false },
  { id: "parent", name: "Parent", required: false },
];

const LINK_TEXT = {
  Blocks: { inward: "is blocked by", outward: "blocks" },
  Relates: { inward: "relates to", outward: "relates to" },
};

const ALL_FIELDS = ["summary", "description", "labels", "issuetype", "parent", "project", "issuelinks", "attachment"];

export async function startFake({
  project = "ABC",
  types = ["Epic", "Story", "Task"],
  linkTypes = ["Blocks", "Relates"],
  required = {},
  searchLag = 0,
  // A broken search that ignores the page token: every page is the first one again, with the same token.
  searchRepeatsPage = false,
} = {}) {
  const typeList = types.map((name, i) => ({ id: String(20001 + i), name }));
  const linkTypeList = linkTypes.map((name, i) => ({
    id: String(10001 + i),
    name,
    inward: LINK_TEXT[name]?.inward ?? name,
    outward: LINK_TEXT[name]?.outward ?? name,
  }));
  const state = { issues: {}, types: typeList, linkTypes: linkTypeList };
  const calls = [];
  const sockets = new Set();
  let received = 0;
  let counter = 0;
  let attachmentCounter = 0;
  let linkCounter = 0;
  let failure = null;
  let writesAllowed = Infinity;
  let writesSeen = 0;
  let base = "";

  // Where the direction of a link lives on the JIRA side: the blocker is the inward issue of the request,
  // the blocked issue the outward one. ASSUMED: a read shows the blocker an entry with outwardIssue naming the
  // blocked issue, and the blocked issue an entry with inwardIssue naming the blocker. The live probe confirms or reverses it.
  const addLink = (typeName, blockerKey, blockedKey) => {
    const id = String(10000 + ++linkCounter);
    const t = linkTypeList.find((l) => l.name === typeName);
    state.issues[blockerKey].links.push({ id, type: t, outwardIssue: { key: blockedKey } });
    state.issues[blockedKey].links.push({ id, type: t, inwardIssue: { key: blockerKey } });
  };

  const view = (issue, fieldsParam) => {
    const wanted = fieldsParam ? fieldsParam.split(",") : ALL_FIELDS;
    const f = issue.fields;
    const all = {
      summary: f.summary,
      description: f.description ?? null,
      labels: f.labels ?? [],
      issuetype: f.issuetype,
      project: f.project,
      ...(f.parent ? { parent: f.parent } : {}),
      issuelinks: issue.links,
      attachment: issue.attachments.map(({ id, filename, size }) => ({ id, filename, size })),
    };
    return {
      id: issue.id,
      key: issue.key,
      self: `${base}/rest/api/3/issue/${issue.id}`,
      fields: Object.fromEntries(Object.entries(all).filter(([k]) => wanted.includes(k))),
    };
  };

  const visibleToSearch = (issue) => received - 1 - issue.seq >= searchLag;

  const readBody = (req) => new Promise((resolve) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
  });

  // The one part named "file" of a multipart/form-data body, with the media type the part names (null when it names none).
  const parseMultipart = (body, contentType) => {
    const m = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType ?? "");
    if (!m) return null;
    const delimiter = Buffer.from(`--${m[1] ?? m[2]}`);
    let at = body.indexOf(delimiter);
    while (at !== -1) {
      const start = at + delimiter.length;
      if (body.subarray(start, start + 2).toString() === "--") return null;
      const headEnd = body.indexOf("\r\n\r\n", start);
      const next = body.indexOf(delimiter, headEnd);
      if (headEnd === -1 || next === -1) return null;
      const head = body.subarray(start, headEnd).toString("utf8");
      const disposition = /content-disposition:[^\r\n]*/i.exec(head)?.[0] ?? "";
      if (/name="file"/.test(disposition)) {
        const filename = /filename="([^"]*)"/.exec(disposition)?.[1] ?? "";
        const type = /^content-type:\s*([^\r\n]*)$/im.exec(head)?.[1].trim() ?? null;
        return { filename, type, bytes: Buffer.from(body.subarray(headEnd + 4, next - 2)) };
      }
      at = next;
    }
    return null;
  };

  const metaFields = (typeName) => [
    ...STANDARD_FIELDS,
    ...(required[typeName] ?? []).map((r) => ({ id: r.id, name: r.name, required: true })),
  ].map((f) => ({ fieldId: f.id, name: f.name, required: f.required, hasDefaultValue: false, key: f.id, operations: ["set"] }));

  const page = (entries, url, key) => {
    const startAt = Number(url.searchParams.get("startAt") ?? 0);
    const maxResults = Math.min(Number(url.searchParams.get("maxResults") ?? 50), 50);
    return { startAt, maxResults, total: entries.length, [key]: entries.slice(startAt, startAt + maxResults) };
  };

  const notFoundIssue = { status: 404, body: { errorMessages: ["Issue does not exist or you do not have permission to see it."], errors: {} } };

  // route(req, url, body) -> { status, body?, headers?, write?, drop? }
  const route = (method, url, body, req) => {
    const path = url.pathname;
    let m;
    if (method === "GET" && path === "/rest/api/3/myself") {
      return { status: 200, body: { accountId: "5b10a2844c20165700ede21g", displayName: "Fake User", emailAddress: "a@b.c", active: true } };
    }
    if (method === "GET" && (m = /^\/rest\/api\/3\/project\/([^/]+)$/.exec(path))) {
      return decodeURIComponent(m[1]) === project
        ? { status: 200, body: { id: "10000", key: project, name: "Fake project" } }
        : { status: 404, body: { errorMessages: [`No project could be found with key '${decodeURIComponent(m[1])}'.`], errors: {} } };
    }
    if (method === "GET" && (m = /^\/rest\/api\/3\/issue\/createmeta\/([^/]+)\/issuetypes(?:\/([^/]+))?$/.exec(path))) {
      if (decodeURIComponent(m[1]) !== project) {
        return { status: 404, body: { errorMessages: ["No project could be found."], errors: {} } };
      }
      if (m[2] === undefined) return { status: 200, body: page(typeList, url, "issueTypes") };
      const type = typeList.find((t) => t.id === decodeURIComponent(m[2]));
      return type
        ? { status: 200, body: page(metaFields(type.name), url, "fields") }
        : { status: 400, body: { errorMessages: ["The issue type selected is invalid."], errors: {} } };
    }
    if (method === "GET" && path === "/rest/api/3/issueLinkType") {
      return { status: 200, body: { issueLinkTypes: linkTypeList } };
    }
    if (method === "POST" && path === "/rest/api/3/issue") {
      const fields = body?.fields;
      if (!fields) return { status: 400, body: { errorMessages: ["Request body is missing fields."], errors: {} } };
      const type = typeList.find((t) => t.id === fields.issuetype?.id);
      if (!type) return { status: 400, body: { errorMessages: [], errors: { issuetype: "Specify a valid issue type" } }, write: true };
      const errors = {};
      if (fields.project?.key !== project) errors.project = "Specify a valid project ID or key";
      if (typeof fields.summary !== "string" || fields.summary === "") errors.summary = "You must specify a summary of the issue.";
      for (const r of required[type.name] ?? []) {
        if (fields[r.id] === undefined) errors[r.id] = `${r.name} is required.`;
      }
      if (fields.parent && !state.issues[fields.parent.key]) errors.parent = "Issue does not exist or you do not have permission to see it.";
      if (Object.keys(errors).length) return { status: 400, body: { errorMessages: [], errors }, write: true };
      const n = ++counter;
      const key = `${project}-${n}`;
      state.issues[key] = {
        id: String(10000 + n),
        key,
        seq: received,
        fields: { ...fields, issuetype: { id: type.id, name: type.name }, project: { key: project } },
        links: [],
        attachments: [],
      };
      return { status: 201, body: { id: state.issues[key].id, key, self: `${base}/rest/api/3/issue/${state.issues[key].id}` }, write: true };
    }
    if ((m = /^\/rest\/api\/3\/issue\/([^/]+)$/.exec(path))) {
      const issue = state.issues[decodeURIComponent(m[1])];
      if (method === "GET") return issue ? { status: 200, body: view(issue, url.searchParams.get("fields")) } : notFoundIssue;
      if (method === "PUT") {
        if (!issue) return { ...notFoundIssue, write: true };
        if (!body?.fields) return { status: 400, body: { errorMessages: ["Request body is missing."], errors: {} }, write: true };
        for (const k of ["summary", "description"]) if (k in body.fields) issue.fields[k] = body.fields[k];
        return { status: 204, write: true };
      }
      if (method === "DELETE") {
        if (!issue) return notFoundIssue;
        for (const other of Object.values(state.issues)) {
          other.links = other.links.filter((l) => (l.outwardIssue ?? l.inwardIssue).key !== issue.key);
        }
        delete state.issues[issue.key];
        return { status: 204 };
      }
    }
    if (method === "POST" && path === "/rest/api/3/issueLink") {
      const type = linkTypeList.find((t) => t.name === body?.type?.name);
      if (!type) return { status: 404, body: { errorMessages: [`No issue link type with name '${body?.type?.name}' found.`], errors: {} }, write: true };
      const blocker = body.inwardIssue?.key;
      const blocked = body.outwardIssue?.key;
      if (!state.issues[blocker] || !state.issues[blocked]) {
        return { status: 404, body: { errorMessages: ["Issue does not exist or you do not have permission to see it."], errors: {} }, write: true };
      }
      addLink(type.name, blocker, blocked);
      return { status: 201, write: true };
    }
    if (method === "POST" && (m = /^\/rest\/api\/3\/issue\/([^/]+)\/attachments$/.exec(path))) {
      if (req.headers["x-atlassian-token"] !== "no-check") {
        return { status: 403, body: { errorMessages: ["XSRF check failed"], errors: {} } };
      }
      const issue = state.issues[decodeURIComponent(m[1])];
      if (!issue) return { ...notFoundIssue, write: true };
      const part = parseMultipart(body, req.headers["content-type"]);
      if (!part) return { status: 400, body: { errorMessages: ["No file part named file."], errors: {} }, write: true };
      const attachment = { id: String(30000 + ++attachmentCounter), filename: part.filename, mimeType: part.type, size: part.bytes.length, bytes: part.bytes };
      issue.attachments.push(attachment);
      return { status: 200, body: [{ id: attachment.id, filename: attachment.filename, size: attachment.size }], write: true };
    }
    if (method === "POST" && path === "/rest/api/3/search/jql") {
      const label = /labels\s*=\s*"([^"]*)"/.exec(body?.jql ?? "")?.[1];
      if (label === undefined) return { status: 400, body: { errorMessages: ["Unsupported JQL."], errors: {} } };
      const matching = Object.values(state.issues).filter(
        (i) => i.fields.project.key === project && (i.fields.labels ?? []).includes(label) && visibleToSearch(i),
      );
      const size = Math.min(body.maxResults ?? 50, 100);
      const offset = body.nextPageToken && !searchRepeatsPage ? Number(Buffer.from(body.nextPageToken, "base64").toString()) : 0;
      const slice = matching.slice(offset, offset + size);
      const fieldsParam = Array.isArray(body.fields) ? body.fields.join(",") : null;
      const more = searchRepeatsPage || offset + size < matching.length;
      return {
        status: 200,
        body: {
          issues: slice.map((i) => view(i, fieldsParam)),
          ...(more ? { nextPageToken: Buffer.from(String(offset + size)).toString("base64") } : {}),
          isLast: !more,
        },
      };
    }
    return { status: 404, body: { errorMessages: [`No route for ${method} ${path}`], errors: {} } };
  };

  const isWrite = (method, path) =>
    (method === "POST" && (path === "/rest/api/3/issue" || path === "/rest/api/3/issueLink" || /\/attachments$/.test(path))) ||
    (method === "PUT" && /^\/rest\/api\/3\/issue\/[^/]+$/.test(path));

  // A throw inside the handler answers 500 with a JSON error, so that a wrong test ends as a failed
  // assertion and not as a request that never gets an answer.
  const handle = (inner) => async (req, res) => {
    try {
      await inner(req, res);
    } catch (e) {
      if (res.headersSent) return res.destroy();
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ errorMessages: [`The fake failed: ${e?.message ?? String(e)}`], errors: {} }));
    }
  };

  const server = http.createServer(handle(async (req, res) => {
    received++;
    const url = new URL(req.url, "http://fake");
    calls.push({ method: req.method, path: url.pathname });
    const raw = await readBody(req);
    const send = (status, body, headers = {}) => {
      res.writeHead(status, { ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...headers });
      res.end(body === undefined ? undefined : JSON.stringify(body));
    };
    if (!/^Basic \S+$/.test(req.headers.authorization ?? "")) {
      return send(401, { errorMessages: ["Client must be authenticated to access this resource."], errors: {} });
    }
    if (failure) {
      const { status, retryAfter } = failure;
      failure = null;
      return send(status, { errorMessages: [`Injected failure ${status}.`], errors: {} }, retryAfter === undefined ? {} : { "Retry-After": String(retryAfter) });
    }
    const jsonBody = () => {
      try { return raw.length ? JSON.parse(raw.toString("utf8")) : null; } catch { return null; }
    };
    const multipart = /\/attachments$/.test(url.pathname) && req.method === "POST";
    const answer = route(req.method, url, multipart ? raw : jsonBody(), req);
    // A write after the n-th is applied by route(), then the socket dies before the answer.
    if (isWrite(req.method, url.pathname) && answer.write && ++writesSeen > writesAllowed) {
      return req.socket.destroy();
    }
    send(answer.status, answer.body, answer.headers);
  }));
  server.on("connection", (s) => { sockets.add(s); s.on("close", () => sockets.delete(s)); });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;

  return {
    url: base,
    state,
    calls,
    failNext(status, { retryAfter } = {}) { failure = { status, retryAfter }; },
    // The first n writes from now on behave normally; each later one is applied and then loses its answer.
    dropAfter(n) { writesAllowed = n; writesSeen = 0; },
    close() {
      return new Promise((resolve) => {
        server.close(() => resolve());
        for (const s of sockets) s.destroy();
      });
    },
  };
}
