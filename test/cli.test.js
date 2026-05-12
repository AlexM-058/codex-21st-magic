import assert from "node:assert/strict";
import test from "node:test";

import {
  BETA_MAGIC_PACKAGE,
  DEFAULT_MAGIC_PACKAGE,
  buildCodexAddArgs,
  buildMagicCommand,
  buildTomlConfig,
  maskSecrets,
  parseArgs,
  resolveApiKey,
} from "../src/cli.js";

test("parseArgs captures install options", () => {
  const options = parseArgs([
    "install",
    "--api-key",
    "abc123",
    "--server-name",
    "magic-ui",
    "--canvas",
    "--github",
    "--force",
  ]);

  assert.equal(options.command, "install");
  assert.equal(options.apiKey, "abc123");
  assert.equal(options.serverName, "magic-ui");
  assert.equal(options.canvas, true);
  assert.equal(options.github, true);
  assert.equal(options.force, true);
});

test("github flag implies canvas flag", () => {
  const options = parseArgs(["install", "--github"]);
  assert.equal(options.github, true);
  assert.equal(options.canvas, true);
});

test("beta flag switches package spec", () => {
  const options = parseArgs(["install", "--beta"]);
  assert.equal(options.packageSpec, BETA_MAGIC_PACKAGE);
});

test("resolveApiKey prefers explicit option over environment", () => {
  const options = parseArgs(["install", "--api-key", "explicit"]);
  assert.equal(resolveApiKey(options, { API_KEY: "env" }), "explicit");
});

test("resolveApiKey supports Magic and 21st env aliases", () => {
  const options = parseArgs(["install"]);
  assert.equal(resolveApiKey(options, { MAGIC_API_KEY: "magic" }), "magic");
  assert.equal(resolveApiKey(options, { API_KEY_21ST: "agent" }), "agent");
});

test("buildMagicCommand mirrors the official package launcher", () => {
  const options = parseArgs(["install"]);
  assert.deepEqual(buildMagicCommand(options, "darwin"), {
    command: "npx",
    args: ["-y", DEFAULT_MAGIC_PACKAGE],
  });
});

test("buildMagicCommand passes canvas and github runtime flags", () => {
  const options = parseArgs(["install", "--github"]);
  assert.deepEqual(buildMagicCommand(options, "linux"), {
    command: "npx",
    args: ["-y", DEFAULT_MAGIC_PACKAGE, "--canvas", "--github"],
  });
});

test("buildMagicCommand uses cmd wrapper on Windows", () => {
  const options = parseArgs(["install"]);
  assert.deepEqual(buildMagicCommand(options, "win32"), {
    command: "cmd",
    args: ["/c", "npx", "-y", DEFAULT_MAGIC_PACKAGE],
  });
});

test("buildCodexAddArgs creates a Codex stdio MCP add command", () => {
  const options = parseArgs(["install", "--server-name", "magic"]);
  assert.deepEqual(buildCodexAddArgs(options, "secret", "linux"), [
    "mcp",
    "add",
    "magic",
    "--env",
    "API_KEY=secret",
    "--",
    "npx",
    "-y",
    DEFAULT_MAGIC_PACKAGE,
  ]);
});

test("buildTomlConfig emits manual Codex config", () => {
  const options = parseArgs(["config", "--server-name", "magic", "--canvas"]);
  assert.equal(
    buildTomlConfig(options, "secret", "linux"),
    [
      "[mcp_servers.magic]",
      'command = "npx"',
      'args = ["-y", "@21st-dev/magic@latest", "--canvas"]',
      "",
      "[mcp_servers.magic.env]",
      'API_KEY = "secret"',
    ].join("\n")
  );
});

test("maskSecrets hides API keys in generated commands", () => {
  assert.equal(
    maskSecrets("codex mcp add magic --env API_KEY=abc123 -- npx"),
    "codex mcp add magic --env API_KEY=***** -- npx"
  );
  assert.equal(maskSecrets('API_KEY = "abc123"'), 'API_KEY = "*****"');
});
