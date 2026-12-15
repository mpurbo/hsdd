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

test("macOS: a non-zero status is cancelled", () => {
  const { run } = stub({ status: 1, stdout: "", stderr: "User canceled." });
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
