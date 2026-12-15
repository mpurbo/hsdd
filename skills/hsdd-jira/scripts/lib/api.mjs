// Shell: the JIRA operations of hsdd-jira by name, with normalized results.
// Every endpoint path, body and response shape of JIRA Cloud lives in this file and is mirrored in test/helpers/jira-fake.mjs.

const ISSUE_FIELDS = "summary,labels,issuetype,parent,issuelinks,attachment";
const PAGE = 50;

const enc = encodeURIComponent;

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

// Every page of a startAt/maxResults endpoint. `pick` takes the entries out of a page.
async function allPages(client, path, pick) {
  const out = [];
  for (let startAt = 0; ;) {
    const page = await client.get(`${path}?startAt=${startAt}&maxResults=${PAGE}`);
    const entries = pick(page ?? {});
    out.push(...entries);
    startAt += entries.length;
    if (entries.length === 0 || startAt >= (page.total ?? 0)) return out;
  }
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

    async searchLabel(label) {
      const jql = `project = "${project}" AND labels = "${label}"`;
      const out = [];
      for (let nextPageToken; ;) {
        const body = { jql, fields: ISSUE_FIELDS.split(","), maxResults: 100, ...(nextPageToken ? { nextPageToken } : {}) };
        const page = await client.post("/rest/api/3/search/jql", body);
        out.push(...(page?.issues ?? []).map(normalize));
        nextPageToken = page?.nextPageToken;
        if (!nextPageToken) return out;
      }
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
      const created = await client.post("/rest/api/3/issue", { fields }, { retry503: false });
      return { key: created.key, id: created.id };
    },

    async editIssue(key, { summary, description }) {
      await client.put(`/rest/api/3/issue/${enc(key)}`, { fields: { summary, description } });
    },

    async link(blockerKey, blockedKey) {
      await client.post("/rest/api/3/issueLink", linkBody(linkType, blockerKey, blockedKey), { retry503: false });
    },

    async attach(key, filename, bytes) {
      const answer = await client.upload(`/rest/api/3/issue/${enc(key)}/attachments`, filename, bytes, { retry503: false });
      return { id: answer[0].id };
    },
  };
}
