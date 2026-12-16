import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync, chmodSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { inTempHome } from "./helpers/jira-sandbox.mjs";
import { join } from "node:path";
import {
  CONFIG_PATH, DEFAULTS, readConfig, writeConfig, emptySidecar, readSidecar, writeSidecar,
  credentialsPath, readCredentials, writeCredentials, normalizeBaseUrl, resolveConnection,
} from "../skills/hsdd-jira/scripts/lib/store.mjs";

const tmp = () => mkdtempSync(join(tmpdir(), "jira-store-"));
const cfg = { baseUrl: "https://a.atlassian.net", project: "PAY" };
const creds = { baseUrl: "https://a.atlassian.net", email: "f@x.com", token: "ftok" };

test("env beats config beats credentials for the base URL", () => {
  const c = { project: "PAY", baseUrl: "https://cfg.example.com" };
  const k = { ...creds, baseUrl: "https://file.example.com" };
  const withEnv = resolveConnection(c, { ...k, token: "t" }, { JIRA_BASE_URL: "https://env.example.com", JIRA_API_TOKEN: "e" });
  assert.equal(withEnv.conn.baseUrl, "https://env.example.com");
  const noEnv = resolveConnection(c, { ...k, baseUrl: "https://cfg.example.com" }, {});
  assert.equal(noEnv.conn.baseUrl, "https://cfg.example.com");
  const fromFile = resolveConnection({ project: "PAY" }, creds, {});
  assert.equal(fromFile.conn.baseUrl, "https://a.atlassian.net");
});

test("env email and token beat the credentials file", () => {
  const r = resolveConnection(cfg, creds, { JIRA_EMAIL: "e@x.com", JIRA_API_TOKEN: "etok" });
  assert.deepEqual(r.conn, { baseUrl: cfg.baseUrl, project: "PAY", email: "e@x.com", token: "etok", tokenFrom: "env" });
  const f = resolveConnection(cfg, creds, {});
  assert.equal(f.conn.tokenFrom, "file");
  assert.equal(f.conn.token, "ftok");
});

test("an empty env value counts as unset", () => {
  const r = resolveConnection(cfg, creds, { JIRA_BASE_URL: "", JIRA_EMAIL: "", JIRA_API_TOKEN: "" });
  assert.equal(r.conn.email, "f@x.com");
  assert.equal(r.conn.tokenFrom, "file");
});

test("missing lists exactly what is absent, in order", () => {
  assert.deepEqual(resolveConnection({}, null, {}), { missing: ["baseUrl", "project", "email", "token"] });
  assert.deepEqual(resolveConnection(cfg, null, {}), { missing: ["email", "token"] });
  assert.deepEqual(resolveConnection({ baseUrl: cfg.baseUrl }, null, { JIRA_EMAIL: "e", JIRA_API_TOKEN: "t" }), { missing: ["project"] });
});

test("http on a non-loopback host is base-url-invalid", () => {
  const r = resolveConnection({ project: "P", baseUrl: "http://example.com" }, null, { JIRA_EMAIL: "e", JIRA_API_TOKEN: "t" });
  assert.equal(r.error.code, "base-url-invalid");
});

test("normalizeBaseUrl", () => {
  assert.equal(normalizeBaseUrl("http://127.0.0.1:8080/"), "http://127.0.0.1:8080");
  assert.equal(normalizeBaseUrl("  https://a.atlassian.net//  "), "https://a.atlassian.net");
  assert.equal(normalizeBaseUrl("http://[::1]:9/"), "http://[::1]:9");
  assert.equal(normalizeBaseUrl("http://localhost"), "http://localhost");
  assert.equal(normalizeBaseUrl("http://example.com"), null);
  assert.equal(normalizeBaseUrl("ftp://localhost"), null);
  assert.equal(normalizeBaseUrl("not a url"), null);
});

test("a stored token does not go to another host", () => {
  const r = resolveConnection({ project: "PAY", baseUrl: "https://evil.example.com" }, creds, {});
  assert.equal(r.error.code, "credentials-host-mismatch");
  assert.match(r.error.message, /a\.atlassian\.net/);
  assert.match(r.error.message, /evil\.example\.com/);
});

test("a token from the environment is exempt from the host rule", () => {
  const r = resolveConnection({ project: "PAY", baseUrl: "https://other.example.com" }, creds, { JIRA_API_TOKEN: "etok" });
  assert.equal(r.conn.tokenFrom, "env");
  assert.equal(r.conn.baseUrl, "https://other.example.com");
});

test("a trailing slash does not change the host", () => {
  const r = resolveConnection({ project: "PAY", baseUrl: "https://a.atlassian.net/" }, creds, {});
  assert.equal(r.conn.baseUrl, "https://a.atlassian.net");
});

test("readConfig: missing file gives the defaults", () => {
  const { config } = readConfig(tmp());
  assert.deepEqual(config, DEFAULTS);
  config.labels.push("x");
  assert.deepEqual(readConfig(tmp()).config.labels, []);
});

test("readConfig: unknown key, non-object and bad JSON are config-invalid", () => {
  const root = tmp();
  mkdirSync(join(root, "hsdd/jira"), { recursive: true });
  const put = (s) => writeFileSync(join(root, CONFIG_PATH), s);
  put('{"foo": 1}');
  const r = readConfig(root);
  assert.equal(r.error.code, "config-invalid");
  assert.match(r.error.message, /foo/);
  put("[]");
  assert.equal(readConfig(root).error.code, "config-invalid");
  put("{nope");
  assert.equal(readConfig(root).error.code, "config-invalid");
  put('{"extraFields": {"epic": {}, "task": {}}}');
  assert.match(readConfig(root).error.message, /task/);
});

test("readConfig merges the file over the defaults", () => {
  const root = tmp();
  mkdirSync(join(root, "hsdd/jira"), { recursive: true });
  writeFileSync(join(root, CONFIG_PATH), '{"project":"PAY","storyType":"Task","extraFields":{"story":{"a":1}}}');
  const { config } = readConfig(root);
  assert.equal(config.project, "PAY");
  assert.equal(config.storyType, "Task");
  assert.equal(config.epicType, "Epic");
  assert.deepEqual(config.extraFields, { epic: {}, story: { a: 1 } });
});

test("writeConfig keeps labels and extraFields and reports changed keys", () => {
  const root = tmp();
  mkdirSync(join(root, "hsdd/jira"), { recursive: true });
  const body = { baseUrl: "https://old.example.com", project: "PAY", labels: ["x"], extraFields: { epic: { f: 1 } } };
  writeFileSync(join(root, CONFIG_PATH), JSON.stringify(body));
  assert.deepEqual(writeConfig(root, { baseUrl: "https://new.example.com", project: "PAY" }), ["baseUrl"]);
  const after = JSON.parse(readFileSync(join(root, CONFIG_PATH), "utf8"));
  assert.deepEqual(after.labels, ["x"]);
  assert.deepEqual(after.extraFields, { epic: { f: 1 } });
  assert.equal(after.baseUrl, "https://new.example.com");
  const before = readFileSync(join(root, CONFIG_PATH), "utf8");
  assert.deepEqual(writeConfig(root, { baseUrl: "https://new.example.com", project: "PAY" }), []);
  assert.equal(readFileSync(join(root, CONFIG_PATH), "utf8"), before);
});

test("writeConfig creates the file when missing", () => {
  const root = tmp();
  assert.deepEqual(writeConfig(root, cfg), ["baseUrl", "project"]);
  assert.equal(readConfig(root).config.project, "PAY");
});

test("sidecar: missing is empty; write round-trips and leaves no temp file", () => {
  const root = tmp();
  assert.deepEqual(readSidecar(root), emptySidecar());
  const s = { ...emptySidecar(), baseUrl: "https://a.atlassian.net", project: "PAY", links: [{ from: "a.1", to: "a.2" }] };
  writeSidecar(root, s);
  assert.deepEqual(readSidecar(root), s);
  assert.deepEqual(readdirSync(join(root, "hsdd/jira")), ["tickets.json"]);
  const text = readFileSync(join(root, "hsdd/jira/tickets.json"), "utf8");
  assert.ok(text.endsWith("}\n"));
  assert.ok(text.includes('\n  "version": 1'));
});

test("credentialsPath honours XDG_CONFIG_HOME, else HOME/.config", () => {
  assert.equal(credentialsPath({ HOME: "/h" }), "/h/.config/hsdd/jira-credentials.json");
  assert.equal(credentialsPath({ HOME: "/h", XDG_CONFIG_HOME: "/x" }), "/x/hsdd/jira-credentials.json");
});

test("credentialsPath falls back from HOME to USERPROFILE to the injected operating system home", () => {
  const suffix = "/.config/hsdd/jira-credentials.json";
  assert.equal(credentialsPath({ USERPROFILE: "/u" }, () => "/os"), `/u${suffix}`);
  assert.equal(credentialsPath({ HOME: "", USERPROFILE: "/u" }, () => "/os"), `/u${suffix}`);
  assert.equal(credentialsPath({}, () => "/os"), `/os${suffix}`);
});

test("credentialsPath: an empty XDG_CONFIG_HOME falls back to the home, and the home is not asked when XDG_CONFIG_HOME is set", () => {
  assert.equal(credentialsPath({ XDG_CONFIG_HOME: "", HOME: "/h" }, () => "/os"), "/h/.config/hsdd/jira-credentials.json");
  assert.equal(credentialsPath({ XDG_CONFIG_HOME: "/x" }, () => { throw new Error("asked"); }), "/x/hsdd/jira-credentials.json");
});

test("credentialsPath: a throwing os.homedir() counts as no home", () => {
  assert.throws(() => credentialsPath({}, () => { throw new Error("no passwd entry"); }), (e) => e.code === "credentials-path");
});

test("credentialsPath throws credentials-path when no absolute path can be built", () => {
  const refused = (e) => e.code === "credentials-path" && /HOME/.test(e.message) && /XDG_CONFIG_HOME/.test(e.message);
  assert.throws(() => credentialsPath({}, () => ""), refused);
  assert.throws(() => credentialsPath({ HOME: "rel" }, () => ""), refused);
  assert.throws(() => credentialsPath({ HOME: "/h", XDG_CONFIG_HOME: "rel/cfg" }, () => "/os"), refused);
  assert.throws(() => credentialsPath({ HOME: "/h", XDG_CONFIG_HOME: "." }, () => "/os"), refused);
});

test("read and write refuse an unresolvable home or a relative XDG_CONFIG_HOME, and create nothing", () => inTempHome(({ stray }) => {
  const refused = (e) => e.code === "credentials-path";
  for (const [env, homedir] of [[{}, () => ""], [{ XDG_CONFIG_HOME: "rel" }, () => "/os"], [{ XDG_CONFIG_HOME: "." }, () => "/os"]]) {
    assert.throws(() => readCredentials(env, homedir), refused);
    assert.throws(() => writeCredentials(env, creds, homedir), refused);
  }
  assert.deepEqual(stray(), []);
}));

test("resolveConnection is never reached with credentials read from a relative path", () => inTempHome(({ stray }) => {
  const read = () => readCredentials({}, () => "");
  assert.throws(() => resolveConnection(cfg, read(), {}), (e) => e.code === "credentials-path");
  assert.deepEqual(stray(), []);
}));

test("with HOME unset, writeCredentials creates no .config directory in the working directory", () => inTempHome(({ cwd, stray }) => {
  const home = tmp();
  try {
    assert.throws(() => writeCredentials({}, creds, () => ""), (e) => e.code === "credentials-path");
    assert.equal(existsSync(join(cwd, ".config")), false);
    writeCredentials({}, creds, () => home);
    assert.deepEqual(stray(), []);
    assert.deepEqual(readCredentials({}, () => home), creds);
  } finally { rmSync(home, { recursive: true, force: true }); }
}));

test("credentials: absent is null; write sets modes 600 and 700, also over an existing file", () => {
  const home = tmp();
  const env = { HOME: home };
  assert.equal(readCredentials(env), null);
  writeCredentials(env, creds);
  assert.deepEqual(readCredentials(env), creds);
  const path = credentialsPath(env);
  assert.equal(statSync(path).mode & 0o777, 0o600);
  assert.equal(statSync(join(home, ".config/hsdd")).mode & 0o777, 0o700);
  chmodSync(path, 0o644);
  writeCredentials(env, { ...creds, token: "new" });
  assert.equal(statSync(path).mode & 0o777, 0o600);
  assert.equal(readCredentials(env).token, "new");
});

test("writeConfig throws config-invalid and leaves an invalid file untouched", () => {
  for (const bytes of ["{nope", '["a"]']) {
    const root = tmp();
    mkdirSync(join(root, "hsdd/jira"), { recursive: true });
    const path = join(root, CONFIG_PATH);
    writeFileSync(path, bytes);
    assert.throws(() => writeConfig(root, cfg), (e) => e.code === "config-invalid" && e.message.includes(CONFIG_PATH));
    assert.equal(readFileSync(path, "utf8"), bytes);
  }
});

test("a file token with no stored host is credentials-host-mismatch; an env token is exempt", () => {
  const partial = { email: "f@x.com", token: "ftok" };
  const r = resolveConnection(cfg, partial, {});
  assert.equal(r.error.code, "credentials-host-mismatch");
  assert.match(r.error.message, /names none/);
  assert.match(r.error.message, /login/);
  assert.equal(resolveConnection(cfg, partial, { JIRA_API_TOKEN: "e" }).conn.tokenFrom, "env");
});

test("writeCredentials replaces a 644 file with a 600 file and leaves no temp file", () => {
  const home = tmp();
  const env = { HOME: home };
  writeCredentials(env, creds);
  const path = credentialsPath(env);
  chmodSync(path, 0o644);
  writeCredentials(env, { ...creds, token: "new" });
  assert.equal(statSync(path).mode & 0o777, 0o600);
  assert.equal(JSON.parse(readFileSync(path, "utf8")).token, "new");
  assert.deepEqual(readdirSync(join(home, ".config/hsdd")), ["jira-credentials.json"]);
});

test("normalizeBaseUrl refuses userinfo, query and fragment, and allows a path", () => {
  assert.equal(normalizeBaseUrl("https://user:tok@a.atlassian.net"), null);
  assert.equal(normalizeBaseUrl("https://user@a.atlassian.net"), null);
  assert.equal(normalizeBaseUrl("https://a.atlassian.net?x=1"), null);
  assert.equal(normalizeBaseUrl("https://a.atlassian.net/#f"), null);
  assert.equal(normalizeBaseUrl("https://a.atlassian.net/?"), null);
  assert.equal(normalizeBaseUrl("https://a.example.com/jira/"), "https://a.example.com/jira");
});

// ---------- the whole-branch review ----------

const configWith = (fields) => {
  const root = tmp();
  mkdirSync(join(root, "hsdd/jira"), { recursive: true });
  writeFileSync(join(root, CONFIG_PATH), JSON.stringify(fields));
  return readConfig(root);
};

test("a contextDir that is absolute or climbs out with .. is config-invalid", () => {
  for (const contextDir of ["/etc", "../outside", "ctx/../../x", "..", "ctx\\..\\..\\x", "C:\\ctx", "\\\\server\\share"]) {
    const r = configWith({ contextDir });
    assert.equal(r.error?.code, "config-invalid", contextDir);
    assert.match(r.error.message, /contextDir/);
    assert.match(r.error.message, /relative path inside the repository/);
  }
  for (const contextDir of ["ctx", "docs/context", "hsdd-context", "a..b"]) {
    assert.equal(configWith({ contextDir }).config?.contextDir, contextDir, contextDir);
  }
});

test("a project that is not a JIRA project key is config-invalid", () => {
  for (const project of ["AB C", "1ABC", "AB-1", 'AB"C', "", "_AB", "ÄBC"]) {
    const r = configWith({ project });
    assert.equal(r.error?.code, "config-invalid", project);
    assert.match(r.error.message, /project key/);
  }
  for (const project of ["ABC", "A", "Ab_9", "PAY2"]) assert.equal(configWith({ project }).config?.project, project, project);
});

const sidecarFile = (text) => {
  const root = tmp();
  mkdirSync(join(root, "hsdd/jira"), { recursive: true });
  writeFileSync(join(root, "hsdd/jira/tickets.json"), text);
  return root;
};

test("readSidecar refuses a version it does not know, and containers of the wrong type, as sidecar-invalid", () => {
  const cases = [
    [{ version: 2 }, /version 2/],
    [{ version: "1" }, /version "1"/],
    [{}, /no version/],
    [{ version: 1, phases: [] }, /"phases" must be an object/],
    [{ version: 1, phases: null }, /"phases" must be an object/],
    [{ version: 1, epics: "x" }, /"epics" must be an object/],
    [{ version: 1, links: {} }, /"links" must be an array/],
    [null, /a JSON object/],
    [[1], /a JSON object/],
  ];
  for (const [file, says] of cases) {
    const root = sidecarFile(JSON.stringify(file));
    assert.throws(() => readSidecar(root), (e) => {
      assert.equal(e.code, "sidecar-invalid", JSON.stringify(file));
      assert.match(e.message, /^hsdd\/jira\/tickets\.json/);
      assert.match(e.message, says);
      return true;
    }, JSON.stringify(file));
  }
  const ok = { ...emptySidecar(), currentEpic: "ABC-1" };
  assert.deepEqual(readSidecar(sidecarFile(JSON.stringify(ok))), ok);
});

test("normalizeBaseUrl puts the scheme and the host in lower case and keeps the path as written", () => {
  assert.equal(normalizeBaseUrl("HTTPS://Foo.Atlassian.NET/"), "https://foo.atlassian.net");
  assert.equal(normalizeBaseUrl("https://Foo.example.com/Jira/"), "https://foo.example.com/Jira");
  assert.equal(normalizeBaseUrl("http://LOCALHOST:8080"), "http://localhost:8080");
  assert.equal(normalizeBaseUrl("https://foo.atlassian.net:443/"), "https://foo.atlassian.net");
});

test("two spellings of one host are one site for the stored token", () => {
  const upper = { ...creds, baseUrl: "https://A.Atlassian.net" };
  const r = resolveConnection({ project: "PAY", baseUrl: "https://a.atlassian.net" }, upper, {});
  assert.equal(r.conn?.tokenFrom, "file", JSON.stringify(r));
  assert.equal(r.conn.baseUrl, "https://a.atlassian.net");
  const mixed = resolveConnection({ project: "PAY", baseUrl: "https://A.ATLASSIAN.NET/" }, creds, {});
  assert.equal(mixed.conn?.baseUrl, "https://a.atlassian.net");
});

test("a write whose rename fails leaves no temporary file behind, for the sidecar and the credentials", () => {
  const root = tmp();
  mkdirSync(join(root, "hsdd/jira/tickets.json"), { recursive: true });
  writeFileSync(join(root, "hsdd/jira/tickets.json/keep"), "x");
  assert.throws(() => writeSidecar(root, emptySidecar()));
  assert.deepEqual(readdirSync(join(root, "hsdd/jira")), ["tickets.json"]);

  const home = tmp();
  const env = { HOME: home };
  mkdirSync(credentialsPath(env), { recursive: true });
  writeFileSync(join(credentialsPath(env), "keep"), "x");
  assert.throws(() => writeCredentials(env, creds));
  assert.deepEqual(readdirSync(join(home, ".config/hsdd")), ["jira-credentials.json"]);
});

test("writeConfig replaces the file through a temporary file and leaves none behind", () => {
  const root = tmp();
  writeConfig(root, cfg);
  writeConfig(root, { ...cfg, project: "NEW" });
  assert.deepEqual(readdirSync(join(root, "hsdd/jira")), ["config.json"]);
  assert.equal(readConfig(root).config.project, "NEW");
});
