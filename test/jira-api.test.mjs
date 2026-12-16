import { test } from "node:test";
import assert from "node:assert/strict";
import { createClient, JiraError } from "../skills/hsdd-jira/scripts/lib/client.mjs";
import { createApi } from "../skills/hsdd-jira/scripts/lib/api.mjs";
import { startFake } from "./helpers/jira-fake.mjs";

const config = { project: "ABC", epicType: "Epic", storyType: "Story", linkType: "Blocks" };

// A fake, a client and an API over it. The test closes the fake itself, in a finally.
async function rig(fakeOptions = {}, { sleep = async () => {} } = {}) {
  const fake = await startFake(fakeOptions);
  const conn = { baseUrl: fake.url, project: "ABC", email: "a@b.c", token: "tok", tokenFrom: "env" };
  const api = createApi(createClient(conn, { sleep }), config);
  return { fake, api, conn };
}

const withRig = (fakeOptions, body) => async () => {
  const r = await rig(fakeOptions);
  try { await body(r); } finally { await r.fake.close(); }
};

const typeId = async (api, name) => (await api.issueTypes()).find((t) => t.name === name).id;
const adf = (text) => ({ type: "doc", version: 1, content: [{ type: "paragraph", content: [{ type: "text", text }] }] });

test("myself, projectInfo, issueTypes and linkTypes round-trip", withRig({}, async ({ api }) => {
  const me = await api.myself();
  assert.deepEqual(Object.keys(me).sort(), ["accountId", "displayName"]);
  assert.equal(typeof me.displayName, "string");
  const project = await api.projectInfo();
  assert.equal(project.key, "ABC");
  assert.equal(typeof project.id, "string");
  const types = await api.issueTypes();
  assert.deepEqual(types.map((t) => t.name), ["Epic", "Story", "Task"]);
  assert.ok(types.every((t) => typeof t.id === "string" && Object.keys(t).length === 2));
  const links = await api.linkTypes();
  assert.deepEqual(links.map((l) => l.name), ["Blocks", "Relates"]);
  assert.ok(links.every((l) => typeof l.id === "string" && Object.keys(l).length === 2));
}));

test("projectInfo of an unknown project is null", async () => {
  const { fake, conn } = await rig();
  try {
    const api = createApi(createClient(conn), { ...config, project: "NOPE" });
    assert.equal(await api.projectInfo(), null);
  } finally { await fake.close(); }
});

test("createFields lists the standard fields and the required ones of the type", withRig(
  { required: { Epic: [{ id: "customfield_10010", name: "Team" }] } },
  async ({ api }) => {
    const epic = await api.createFields(await typeId(api, "Epic"));
    const by = Object.fromEntries(epic.map((f) => [f.id, f]));
    assert.deepEqual(by.summary, { id: "summary", name: "Summary", required: true, hasDefault: false });
    assert.equal(by.parent.required, false);
    assert.equal(by.labels.required, false);
    assert.deepEqual(by.customfield_10010, { id: "customfield_10010", name: "Team", required: true, hasDefault: false });
    const story = await api.createFields(await typeId(api, "Story"));
    assert.ok(!story.some((f) => f.id === "customfield_10010"));
  },
));

test("createFields is null when the metadata cannot be read", withRig({}, async ({ api }) => {
  assert.equal(await api.createFields("99999"), null);
}));

test("createFields and issueTypes follow the paging of the metadata", async () => {
  const entries = Array.from({ length: 5 }, (_, i) => ({ id: String(i), name: `T${i}` }));
  const get = async (path) => {
    const url = new URL(path, "http://x");
    const startAt = Number(url.searchParams.get("startAt") ?? 0);
    const page = entries.slice(startAt, startAt + 2);
    return url.pathname.endsWith("/issuetypes")
      ? { issueTypes: page, startAt, maxResults: 2, total: 5 }
      : { fields: page.map((e) => ({ fieldId: e.id, name: e.name, required: false, hasDefaultValue: true })), startAt, maxResults: 2, total: 5 };
  };
  const api = createApi({ get }, config);
  assert.deepEqual((await api.issueTypes()).map((t) => t.id), ["0", "1", "2", "3", "4"]);
  const fields = await api.createFields("7");
  assert.equal(fields.length, 5);
  assert.equal(fields[0].hasDefault, true);
});

test("createIssue and issue round-trip into the normalized Issue", withRig({}, async ({ api, fake }) => {
  const epic = await api.createIssue({ typeId: await typeId(api, "Epic"), summary: "Payments", description: adf("d"), labels: ["hsdd"] });
  assert.deepEqual(Object.keys(epic).sort(), ["id", "key"]);
  assert.equal(epic.key, "ABC-1");
  assert.equal(epic.id, "10001");
  const story = await api.createIssue({ typeId: await typeId(api, "Story"), summary: "P1 Login", description: adf("s"), labels: ["hsdd", "hsdd-p1"], parent: epic.key });
  assert.deepEqual(await api.issue(story.key), {
    key: "ABC-2", id: "10002", summary: "P1 Login", labels: ["hsdd", "hsdd-p1"],
    type: "Story", parent: "ABC-1", blocks: [], attachments: [],
  });
  assert.equal((await api.issue(epic.key)).parent, null);
  assert.equal((await api.issue(epic.key)).type, "Epic");
  assert.deepEqual(fake.state.issues["ABC-2"].fields.description, adf("s"));
}));

test("issue of an unknown key is null", withRig({}, async ({ api }) => {
  assert.equal(await api.issue("ABC-404"), null);
}));

test("createIssue puts the fields of the CLI over extra, and replaces {summary} in extra", withRig({}, async ({ api, fake }) => {
  const { key } = await api.createIssue({
    typeId: await typeId(api, "Story"), summary: "Real", description: adf("x"), labels: ["real"],
    extra: { summary: "Sneaky", labels: ["sneaky"], customfield_10020: "{summary}", priority: { name: "High" } },
  });
  const f = fake.state.issues[key].fields;
  assert.equal(f.summary, "Real");
  assert.deepEqual(f.labels, ["real"]);
  assert.equal(f.customfield_10020, "Real");
  assert.deepEqual(f.priority, { name: "High" });
}));

test("a required field missing from a create is a 400 naming the field", withRig(
  { required: { Story: [{ id: "customfield_10010", name: "Team" }] } },
  async ({ api, fake }) => {
    const story = await typeId(api, "Story");
    const args = { typeId: story, summary: "S", description: adf("x"), labels: [] };
    await assert.rejects(api.createIssue(args), (e) => {
      assert.ok(e instanceof JiraError);
      assert.equal(e.status, 400);
      assert.match(e.detail, /customfield_10010: Team is required\./);
      return true;
    });
    assert.deepEqual(Object.keys(fake.state.issues), []);
    const { key } = await api.createIssue({ ...args, extra: { customfield_10010: "core" } });
    assert.equal(key, "ABC-1");
  },
));

test("createIssue with an unknown type id is a 400 on issuetype", withRig({}, async ({ api }) => {
  await assert.rejects(api.createIssue({ typeId: "1", summary: "S", description: adf("x"), labels: [] }), (e) => {
    assert.equal(e.status, 400);
    assert.match(e.detail, /issuetype/);
    return true;
  });
}));

test("editIssue changes summary and description and resolves to nothing", withRig({}, async ({ api, fake }) => {
  const { key } = await api.createIssue({ typeId: await typeId(api, "Story"), summary: "Old", description: adf("old"), labels: ["l"] });
  assert.equal(await api.editIssue(key, { summary: "New", description: adf("new") }), undefined);
  assert.equal((await api.issue(key)).summary, "New");
  assert.deepEqual(fake.state.issues[key].fields.description, adf("new"));
  assert.deepEqual((await api.issue(key)).labels, ["l"]);
}));

test("editIssue of an unknown key rejects with 404", withRig({}, async ({ api }) => {
  await assert.rejects(api.editIssue("ABC-9", { summary: "x", description: adf("x") }), (e) => e.status === 404);
}));

test("link(blocker, blocked) shows in blocks of the blocker only", withRig({}, async ({ api, fake }) => {
  const story = await typeId(api, "Story");
  const mk = (summary) => api.createIssue({ typeId: story, summary, description: adf(summary), labels: [] });
  await mk("a"); await mk("b");
  assert.equal(await api.link("ABC-1", "ABC-2"), undefined);
  assert.deepEqual((await api.issue("ABC-1")).blocks, ["ABC-2"]);
  assert.deepEqual((await api.issue("ABC-2")).blocks, []);
  const wire = await fetch(`${fake.url}/rest/api/3/issue/ABC-2?fields=issuelinks`, { headers: { Authorization: "Basic eA==" } }).then((r) => r.json());
  assert.deepEqual(wire.fields.issuelinks.map((l) => [l.type.name, l.inwardIssue?.key, l.outwardIssue?.key]), [["Blocks", "ABC-1", undefined]]);
}));

test("a link of another type is not in blocks", async () => {
  const { fake, api } = await rig();
  try {
    const story = await typeId(api, "Story");
    for (const s of ["a", "b"]) await api.createIssue({ typeId: story, summary: s, description: adf(s), labels: [] });
    const other = createApi(createClient({ baseUrl: fake.url, project: "ABC", email: "a@b.c", token: "t" }), { ...config, linkType: "Relates" });
    await other.link("ABC-1", "ABC-2");
    assert.deepEqual((await api.issue("ABC-1")).blocks, []);
    assert.deepEqual((await other.issue("ABC-1")).blocks, ["ABC-2"]);
  } finally { await fake.close(); }
});

test("link with an unknown key rejects with 404", withRig({}, async ({ api }) => {
  await api.createIssue({ typeId: await typeId(api, "Story"), summary: "a", description: adf("a"), labels: [] });
  await assert.rejects(api.link("ABC-1", "ABC-7"), (e) => e.status === 404);
}));

test("attach stores the bytes under the issue and the Issue lists the attachment", withRig({}, async ({ api, fake }) => {
  const { key } = await api.createIssue({ typeId: await typeId(api, "Story"), summary: "a", description: adf("a"), labels: [] });
  const bytes = Buffer.from([0, 1, 2, 255, 13, 10, 45, 45, 200]);
  const { id } = await api.attach(key, "context.md", bytes);
  assert.equal(typeof id, "string");
  const stored = fake.state.issues[key].attachments[0];
  assert.equal(stored.filename, "context.md");
  assert.equal(stored.size, bytes.length);
  assert.ok(Buffer.from(stored.bytes).equals(bytes));
  assert.deepEqual((await api.issue(key)).attachments, [{ id, filename: "context.md" }]);
}));

test("attach sends a .md file as text/markdown in UTF-8, and a file of any other name without a type of its own", withRig({}, async ({ api, fake }) => {
  const { key } = await api.createIssue({ typeId: await typeId(api, "Story"), summary: "a", description: adf("a"), labels: [] });
  await api.attach(key, "shop.api.2.abcd1234.md", Buffer.from("# Current Phase\n"));
  await api.attach(key, "notes.txt", Buffer.from("plain\n"));
  const [md, other] = fake.state.issues[key].attachments;
  assert.equal(md.mimeType, "text/markdown; charset=utf-8");
  // fetch names application/octet-stream for a part whose Blob has no type: what JIRA stored in the live run.
  assert.equal(other.mimeType, "application/octet-stream");
}));

test("searchLabel follows every page of 120 issues, in creation order, in the project", withRig({}, async ({ api, fake }) => {
  const story = await typeId(api, "Story");
  for (let i = 0; i < 120; i++) {
    await api.createIssue({ typeId: story, summary: `s${i}`, description: adf("x"), labels: ["hsdd", i % 2 ? "odd" : "even"] });
  }
  await api.createIssue({ typeId: story, summary: "other", description: adf("x"), labels: ["elsewhere"] });
  const before = fake.calls.length;
  const all = await api.searchLabel("hsdd");
  assert.equal(all.length, 120);
  assert.deepEqual(all.map((i) => i.key).slice(0, 3), ["ABC-1", "ABC-2", "ABC-3"]);
  assert.equal(all[119].key, "ABC-120");
  assert.equal(fake.calls.slice(before).length, 2);
  assert.ok(fake.calls.slice(before).every((c) => c.method === "POST" && c.path === "/rest/api/3/search/jql"));
  assert.equal((await api.searchLabel("odd")).length, 60);
  assert.deepEqual(await api.searchLabel("nothing"), []);
}));

test("searchLag hides an issue from the search until k further requests", withRig({ searchLag: 2 }, async ({ api }) => {
  const { key } = await api.createIssue({ typeId: await typeId(api, "Story"), summary: "a", description: adf("a"), labels: ["hsdd"] });
  assert.deepEqual(await api.searchLabel("hsdd"), []);
  assert.deepEqual(await api.searchLabel("hsdd"), []);
  assert.deepEqual((await api.searchLabel("hsdd")).map((i) => i.key), [key]);
  assert.equal((await api.issue(key)).key, key);
}));

test("failNext(429, retryAfter) is retried by the client after sleeping", async () => {
  const sleeps = [];
  const { fake, api } = await rig({}, { sleep: async (ms) => { sleeps.push(ms); } });
  try {
    fake.failNext(429, { retryAfter: 1 });
    assert.equal((await api.myself()).displayName.length > 0, true);
    assert.deepEqual(sleeps, [1000]);
    assert.equal(fake.calls.filter((c) => c.path === "/rest/api/3/myself").length, 2);
  } finally { await fake.close(); }
});

test("failNext(503) on createIssue is not retried and the issue is not created", withRig({}, async ({ api, fake }) => {
  const story = await typeId(api, "Story");
  fake.failNext(503);
  await assert.rejects(api.createIssue({ typeId: story, summary: "a", description: adf("a"), labels: [] }), (e) => e.status === 503);
  assert.equal(fake.calls.filter((c) => c.method === "POST" && c.path === "/rest/api/3/issue").length, 1);
  assert.deepEqual(Object.keys(fake.state.issues), []);
}));

test("failNext(503) on attach is not retried and no attachment is stored", withRig({}, async ({ api, fake }) => {
  const { key } = await api.createIssue({ typeId: await typeId(api, "Story"), summary: "a", description: adf("a"), labels: [] });
  fake.failNext(503);
  await assert.rejects(api.attach(key, "context.md", Buffer.from("hello")), (e) => e.status === 503);
  assert.equal(fake.calls.filter((c) => c.method === "POST" && c.path.endsWith("/attachments")).length, 1);
  assert.deepEqual(fake.state.issues[key].attachments, []);
}));

test("dropAfter(n) applies the write and then destroys the socket, from the n+1-th write on", withRig({}, async ({ api, fake }) => {
  const story = await typeId(api, "Story");
  const mk = (s) => api.createIssue({ typeId: story, summary: s, description: adf(s), labels: [] });
  fake.dropAfter(1);
  await mk("one");
  await assert.rejects(mk("two"), (e) => e.code === "unreachable");
  assert.deepEqual(Object.values(fake.state.issues).map((i) => i.fields.summary), ["one", "two"]);
  assert.equal((await api.issue("ABC-2")).summary, "two");
}));

test("a request without credentials is a 401", withRig({}, async ({ fake }) => {
  assert.equal((await fetch(`${fake.url}/rest/api/3/myself`)).status, 401);
}));

test("close() resolves and leaves nothing listening", async () => {
  const { fake } = await rig();
  await fake.close();
  await assert.rejects(fetch(`${fake.url}/rest/api/3/myself`));
});

// ---------- the whole-branch review ----------

test("allPages without a total goes on until a page is shorter than the page size", async () => {
  const entries = Array.from({ length: 110 }, (_, i) => ({ id: String(i), name: `T${i}` }));
  const asked = [];
  const get = async (path) => {
    const url = new URL(path, "http://x");
    const startAt = Number(url.searchParams.get("startAt"));
    asked.push(startAt);
    return { issueTypes: entries.slice(startAt, startAt + 50) };
  };
  const types = await createApi({ get }, config).issueTypes();
  assert.equal(types.length, 110);
  assert.deepEqual(asked, [0, 50, 100]);
});

test("allPages: a null or malformed page is an http error with a clear message", async () => {
  for (const page of [null, "text", [1, 2], { issueTypes: "not a list" }]) {
    const api = createApi({ get: async () => page }, config);
    await assert.rejects(api.issueTypes(), (e) => {
      assert.ok(e instanceof JiraError, String(e));
      assert.equal(e.code, "http");
      assert.match(e.message, /page/);
      return true;
    }, JSON.stringify(page));
  }
});

test("searchLabel escapes the backslash and the double quote of the project and the label in the JQL", async () => {
  const sent = [];
  const post = async (path, body) => { sent.push(body.jql); return { issues: [], isLast: true }; };
  await createApi({ post }, { ...config, project: "ABC" }).searchLabel('hsdd-a"b\\c');
  await createApi({ post }, { ...config, project: 'A"B\\C' }).searchLabel("hsdd-x");
  assert.equal(sent[0], 'project = "ABC" AND labels = "hsdd-a\\"b\\\\c"');
  assert.equal(sent[1], 'project = "A\\"B\\\\C" AND labels = "hsdd-x"');
});

// A search endpoint that answers from `pages` (a function of the call number), and gives up after `limit` calls.
const searching = (pages, limit = 150) => {
  let n = 0;
  const post = async () => {
    n += 1;
    if (n > limit) throw new Error(`the search was called ${n} times`);
    return pages(n);
  };
  return { post, calls: () => n };
};
const anIssue = (n) => ({ key: `ABC-${n}`, id: String(n), fields: { summary: `s${n}`, labels: ["hsdd"], issuetype: { name: "Story" } } });

test("searchLabel stops on isLast and on an empty page", async () => {
  const last = searching(() => ({ issues: [anIssue(1)], nextPageToken: "more", isLast: true }));
  assert.deepEqual((await createApi(last, config).searchLabel("hsdd")).map((i) => i.key), ["ABC-1"]);
  assert.equal(last.calls(), 1);
  const empty = searching((n) => ({ issues: n === 1 ? [anIssue(1)] : [], nextPageToken: `t${n}` }));
  assert.deepEqual((await createApi(empty, config).searchLabel("hsdd")).map((i) => i.key), ["ABC-1"]);
  assert.equal(empty.calls(), 2);
});

// A partial result could miss a labelled Story, and the run would create a second one.
const repeatedPage = (e) => {
  assert.ok(e instanceof JiraError, String(e));
  assert.equal(e.code, "http");
  assert.match(e.message, /the label search for hsdd repeated a page/);
  return true;
};

test("a page token the label search already returned is an http error, not a partial result", withRig({ searchRepeatsPage: true }, async ({ api, fake }) => {
  await api.createIssue({ typeId: await typeId(api, "Story"), summary: "a", description: adf("a"), labels: ["hsdd"] });
  const before = fake.calls.length;
  await assert.rejects(api.searchLabel("hsdd"), repeatedPage);
  assert.equal(fake.calls.slice(before).length, 2);
  const repeated = searching((n) => ({ issues: [anIssue(n)], nextPageToken: "same" }), 5);
  await assert.rejects(createApi(repeated, config).searchLabel("hsdd"), repeatedPage);
  assert.equal(repeated.calls(), 2);
}));

test("searchLabel gives up after 100 pages with an http error that says the search did not end", async () => {
  const endless = searching((n) => ({ issues: [anIssue(n)], nextPageToken: `t${n}` }));
  await assert.rejects(createApi(endless, config).searchLabel("hsdd"), (e) => {
    assert.ok(e instanceof JiraError, String(e));
    assert.equal(e.code, "http");
    assert.match(e.message, /did not end/);
    return true;
  });
  assert.equal(endless.calls(), 100);
});

test("a create or an upload answered with an empty body gives its own message, not a TypeError", async () => {
  const api = createApi({ post: async () => null, upload: async () => null }, config);
  assert.deepEqual(await api.createIssue({ typeId: "1", summary: "S", description: adf("x"), labels: [] }), { key: undefined, id: undefined });
  for (const answer of [null, [], [{}], {}]) {
    const upload = createApi({ upload: async () => answer }, config);
    await assert.rejects(upload.attach("ABC-1", "f.md", Buffer.from("x")), (e) => {
      assert.ok(!(e instanceof TypeError), e.message);
      assert.match(e.message, /JIRA answered the upload without an attachment id/);
      return true;
    }, JSON.stringify(answer));
  }
});

test("the fake answers 500 with a JSON error when its handler throws, so a wrong test fails and does not hang", withRig({}, async ({ fake }) => {
  const res = await fetch(`${fake.url}/rest/api/3/issue/%ZZ`, { headers: { Authorization: "Basic eA==" }, signal: AbortSignal.timeout(5000) });
  assert.equal(res.status, 500);
  const body = await res.json();
  assert.ok(Array.isArray(body.errorMessages) && body.errorMessages.length === 1, JSON.stringify(body));
}));
