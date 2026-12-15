import { test } from "node:test";
import assert from "node:assert/strict";
import { askToken } from "../skills/hsdd-jira/scripts/lib/dialog.mjs";

const stub = (result) => {
  const calls = [];
  const run = (cmd, args, opts) => { calls.push({ cmd, args, opts }); return result; };
  return { calls, run };
};

test("macOS: the trimmed stdout of osascript is the token", () => {
  const { calls, run } = stub({ status: 0, stdout: "  tok-123 \n", stderr: "" });
  assert.deepEqual(askToken({ platform: "darwin", env: {}, run }), { token: "tok-123" });
  assert.equal(calls[0].cmd, "osascript");
  assert.ok(calls[0].args.join(" ").includes("with hidden answer"));
});

test("macOS: a non-zero status with error -128 is cancelled", () => {
  const { run } = stub({ status: 1, stdout: "", stderr: "execution error: User canceled. (-128)" });
  const r = askToken({ platform: "darwin", env: {}, run });
  assert.equal(r.reason, "cancelled");
  assert.ok(r.why);
});

test("macOS: spaces and a newline are an empty answer (Review Focus 5)", () => {
  const { run } = stub({ status: 0, stdout: "   \n", stderr: "" });
  assert.equal(askToken({ platform: "darwin", env: {}, run }).reason, "empty");
});

test("macOS: osascript missing is unavailable", () => {
  const { run } = stub({ status: null, stdout: "", error: Object.assign(new Error("spawn"), { code: "ENOENT" }) });
  assert.equal(askToken({ platform: "darwin", env: {}, run }).reason, "unavailable");
});

test("Linux with a display uses zenity --password", () => {
  const { calls, run } = stub({ status: 0, stdout: "tok\n", stderr: "" });
  assert.deepEqual(askToken({ platform: "linux", env: { DISPLAY: ":0" }, run }), { token: "tok" });
  assert.equal(calls[0].cmd, "zenity");
  assert.ok(calls[0].args.includes("--password"));
});

test("Linux with WAYLAND_DISPLAY only also tries zenity", () => {
  const { calls, run } = stub({ status: 0, stdout: "tok\n", stderr: "" });
  assert.deepEqual(askToken({ platform: "linux", env: { WAYLAND_DISPLAY: "wayland-0" }, run }), { token: "tok" });
  assert.equal(calls.length, 1);
});

test("Linux with no display is unavailable and spawns nothing", () => {
  const { calls, run } = stub({ status: 0, stdout: "x", stderr: "" });
  assert.equal(askToken({ platform: "linux", env: {}, run }).reason, "unavailable");
  assert.equal(calls.length, 0);
});

test("Linux: zenity cancelled and zenity missing", () => {
  assert.equal(askToken({ platform: "linux", env: { DISPLAY: ":0" }, run: stub({ status: 1, stdout: "" }).run }).reason, "cancelled");
  const missing = stub({ status: null, stdout: "", error: Object.assign(new Error("x"), { code: "ENOENT" }) });
  assert.equal(askToken({ platform: "linux", env: { DISPLAY: ":0" }, run: missing.run }).reason, "unavailable");
});

test("win32 is unavailable and spawns nothing", () => {
  const { calls, run } = stub({ status: 0, stdout: "x" });
  assert.equal(askToken({ platform: "win32", env: { DISPLAY: ":0" }, run }).reason, "unavailable");
  assert.equal(calls.length, 0);
});

// ---------- the whole-branch review ----------

test("macOS: only error -128 in stderr is a cancel", () => {
  const { run } = stub({ status: 1, stdout: "", stderr: "0:180: execution error: User canceled. (-128)\n" });
  assert.equal(askToken({ platform: "darwin", env: {}, run }).reason, "cancelled");
});

test("macOS: any other failure says the dialog could not open, and never quotes its stdout", () => {
  for (const result of [
    { status: 1, stdout: "tok-in-stdout", stderr: "0:42: execution error: Not authorized to send Apple events to System Events. (-1743)\n" },
    { status: 1, stdout: "tok-in-stdout", stderr: "" },
    { status: null, signal: "SIGKILL", stdout: "tok-in-stdout", stderr: "" },
  ]) {
    const r = askToken({ platform: "darwin", env: {}, run: stub(result).run });
    assert.equal(r.reason, "unavailable", JSON.stringify(result));
    assert.ok(r.why && !r.why.includes("tok-in-stdout"), r.why);
    assert.ok(!r.why.includes("Apple events"), "the text of stderr is not quoted either");
  }
  assert.match(askToken({ platform: "darwin", env: {}, run: stub({ status: 1, stdout: "", stderr: "x (-1743)" }).run }).why, /-1743/);
});

test("Linux: only zenity's status 1 is a cancel; another status says the dialog could not open", () => {
  assert.equal(askToken({ platform: "linux", env: { DISPLAY: ":0" }, run: stub({ status: 1, stdout: "" }).run }).reason, "cancelled");
  const other = askToken({ platform: "linux", env: { DISPLAY: ":0" }, run: stub({ status: 255, stdout: "tok-in-stdout", stderr: "Gtk-WARNING" }).run });
  assert.equal(other.reason, "unavailable");
  assert.ok(!other.why.includes("tok-in-stdout"));
  assert.match(other.why, /255/);
});
