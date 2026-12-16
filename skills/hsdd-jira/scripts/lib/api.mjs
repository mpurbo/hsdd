// Shell: the JIRA operations of hsdd-jira by name, with normalized results.
// Every endpoint path, body and response shape of JIRA Cloud lives in this file and is mirrored in test/helpers/jira-fake.mjs.
import { JiraError } from "./client.mjs";

const ISSUE_FIELDS = "summary,labels,issuetype,parent,issuelinks,attachment";
const PAGE = 50;
const MAX_PAGES = 100;

const enc = encodeURIComponent;
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
// A JQL string literal: the backslash and the double quote are escaped.
const jqlString = (s) => `"${String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
const malformed = (what) => new JiraError("http", `JIRA answered ${what} with a page that hsdd-jira cannot read`);

// The direction of a link. link(blocker, blocked) sends the blocker as inwardIssue.
// On a read, the issue a link blocks is named under outwardIssue. Both sides of this assumption are here.
const linkBody = (linkType, blockerKey, blockedKey) => ({
  type: { name: linkType },
  inwardIssue: { key: blockerKey },
  outwardIssue: { key: blockedKey },
});
const blockedKeysOf = (linkType, issuelinks) =>
  issuelinks.filter((l) => l.type?.name === linkType && l.outwardIssue).map((l) => l.outwardIssue.key);

const toIssue = (linkType) => (bean) => {
  const f = bean.fields ?? {};
  return {
    key: bean.key,
    id: bean.id,
    summary: f.summary ?? "",
    labels: f.labels ?? [],
    type: f.issuetype?.name ?? "",
    parent: f.parent?.key ?? null,
    blocks: blockedKeysOf(linkType, f.issuelinks ?? []),
    attachments: (f.attachment ?? []).map((a) => ({ id: a.id, filename: a.filename })),
  };
};

// Every page of a startAt/maxResults endpoint. `pick` takes the entries out of a page. With a total, the
// pages end at the total; without one, at the first page shorter than the page size.
async function allPages(client, path, pick) {
  const out = [];
  let startAt = 0;
  for (let pages = 0; pages < MAX_PAGES; pages++) {
    const page = await client.get(`${path}?startAt=${startAt}&maxResults=${PAGE}`);
    const entries = isObject(page) ? pick(page) : null;
    if (!Array.isArray(entries)) throw malformed(path);
    out.push(...entries);
    startAt += entries.length;
    const size = Number.isInteger(page.maxResults) && page.maxResults > 0 ? page.maxResults : PAGE;
    const ended = typeof page.total === "number" ? startAt >= page.total : entries.length < size;
    if (entries.length === 0 || ended) return out;
  }
  throw new JiraError("http", `the pages of ${path} did not end after ${MAX_PAGES} pages`);
}

export function createApi(client, { project, linkType }) {
  const normalize = toIssue(linkType);
  const projectPath = `/rest/api/3/issue/createmeta/${enc(project)}/issuetypes`;

  return {
    async myself() {
      const me = await client.get("/rest/api/3/myself");
      return { accountId: me.accountId, displayName: me.displayName };
    },

    async projectInfo() {
      const p = await client.get(`/rest/api/3/project/${enc(project)}`, { allow404: true });
      return p === null ? null : { key: p.key, id: p.id };
    },

    async issueTypes() {
      const types = await allPages(client, projectPath, (p) => p.issueTypes ?? p.createMetaIssueType ?? []);
      return types.map((t) => ({ id: t.id, name: t.name }));
    },

    async linkTypes() {
      const body = await client.get("/rest/api/3/issueLinkType");
      return (body?.issueLinkTypes ?? []).map((t) => ({ id: t.id, name: t.name }));
    },

    // null when the metadata cannot be read, for whatever reason.
    async createFields(typeId) {
      try {
        const fields = await allPages(client, `${projectPath}/${enc(typeId)}`, (p) => p.fields ?? p.results ?? []);
        return fields.map((f) => ({ id: f.fieldId, name: f.name, required: f.required === true, hasDefault: f.hasDefaultValue === true }));
      } catch {
        return null;
      }
    },

    async issue(key) {
      const bean = await client.get(`/rest/api/3/issue/${enc(key)}?fields=${ISSUE_FIELDS}`, { allow404: true });
      return bean === null ? null : normalize(bean);
    },

    // Ends on the last page (isLast, or no next token) and on an empty page. A page token the search
    // returned before is an error, as is a search that has not ended after 100 pages: a partial result
    // could miss a labelled Story, and the run would create a second one.
    async searchLabel(label) {
      const jql = `project = ${jqlString(project)} AND labels = ${jqlString(label)}`;
      const out = [];
      const seen = new Set();
      let nextPageToken;
      for (let pages = 0; pages < MAX_PAGES; pages++) {
        const body = { jql, fields: ISSUE_FIELDS.split(","), maxResults: 100, ...(nextPageToken ? { nextPageToken } : {}) };
        const page = await client.post("/rest/api/3/search/jql", body);
        const issues = isObject(page) ? page.issues ?? [] : null;
        if (!Array.isArray(issues)) throw malformed("the label search");
        out.push(...issues.map(normalize));
        nextPageToken = page.nextPageToken;
        if (page.isLast === true || issues.length === 0 || !nextPageToken) return out;
        if (seen.has(nextPageToken)) {
          throw new JiraError("http", `the label search for ${label} repeated a page: JIRA returned a page token it had returned before, so the search cannot be read to its end`);
        }
        seen.add(nextPageToken);
      }
      throw new JiraError("http", `the label search for ${label} did not end after ${MAX_PAGES} pages`);
    },

    // The fields the CLI sets come after extra, so extra never replaces them.
    async createIssue({ typeId, summary, description, labels, parent, extra = {} }) {
      const substituted = Object.fromEntries(
        Object.entries(extra).map(([k, v]) => [k, v === "{summary}" ? summary : v]),
      );
      const fields = {
        ...substituted,
        project: { key: project },
        issuetype: { id: typeId },
        summary,
        description,
        labels,
        ...(parent ? { parent: { key: parent } } : {}),
      };
      // An empty answer gives no key; execute reports a create without a key and keeps its pending entry.
      const created = await client.post("/rest/api/3/issue", { fields }, { retry503: false });
      return { key: created?.key, id: created?.id };
    },

    async editIssue(key, { summary, description }) {
      await client.put(`/rest/api/3/issue/${enc(key)}`, { fields: { summary, description } });
    },

    async link(blockerKey, blockedKey) {
      await client.post("/rest/api/3/issueLink", linkBody(linkType, blockerKey, blockedKey), { retry503: false });
    },

    async attach(key, filename, bytes) {
      const answer = await client.upload(`/rest/api/3/issue/${enc(key)}/attachments`, filename, bytes, { retry503: false });
      const id = Array.isArray(answer) ? answer[0]?.id : undefined;
      if (id === undefined || id === null) {
        throw new Error("JIRA answered the upload without an attachment id. The file may be on the issue: the next run finds it there by its name and does not upload it again");
      }
      return { id };
    },
  };
}
