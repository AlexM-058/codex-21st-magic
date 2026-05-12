import { spawnSync } from "node:child_process";
import process from "node:process";

export const DEFAULT_SERVER_NAME = "magic";
export const DEFAULT_MAGIC_PACKAGE = "@21st-dev/magic@latest";
export const BETA_MAGIC_PACKAGE = "@21st-dev/magic@beta";
export const PLACEHOLDER_API_KEY = "YOUR_API_KEY";

const MAGIC_TOOLS = [
  "21st_magic_component_builder",
  "21st_magic_component_inspiration",
  "21st_magic_component_refiner",
  "logo_search",
];

export function parseArgs(argv) {
  const [command = "help", ...rest] = argv;
  const options = {
    command,
    serverName: DEFAULT_SERVER_NAME,
    packageSpec: DEFAULT_MAGIC_PACKAGE,
    apiKey: undefined,
    canvas: false,
    github: false,
    force: false,
    dryRun: false,
    help: false,
  };

  for (let i = 0; i < rest.length; i += 1) {
    const arg = rest[i];

    if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--force" || arg === "-f" || arg === "--yes" || arg === "-y") {
      options.force = true;
    } else if (arg === "--dry-run") {
      options.dryRun = true;
    } else if (arg === "--canvas") {
      options.canvas = true;
    } else if (arg === "--github") {
      options.github = true;
      options.canvas = true;
    } else if (arg === "--beta") {
      options.packageSpec = BETA_MAGIC_PACKAGE;
    } else if (arg.startsWith("--api-key=")) {
      options.apiKey = arg.slice("--api-key=".length);
    } else if (arg === "--api-key") {
      options.apiKey = requireValue(rest, ++i, "--api-key");
    } else if (arg.startsWith("--server-name=")) {
      options.serverName = arg.slice("--server-name=".length);
    } else if (arg === "--server-name" || arg === "--name") {
      options.serverName = requireValue(rest, ++i, arg);
    } else if (arg.startsWith("--package=")) {
      options.packageSpec = arg.slice("--package=".length);
    } else if (arg === "--package") {
      options.packageSpec = requireValue(rest, ++i, "--package");
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  return options;
}

function requireValue(args, index, option) {
  const value = args[index];
  if (!value) {
    throw new Error(`Missing value for ${option}`);
  }
  return value;
}

export function resolveApiKey(options, env = process.env) {
  return (
    options.apiKey ||
    env.API_KEY ||
    env.TWENTY_FIRST_API_KEY ||
    env.MAGIC_API_KEY ||
    env.API_KEY_21ST ||
    PLACEHOLDER_API_KEY
  );
}

export function buildMagicCommand(options, platform = process.platform) {
  const magicArgs = ["-y", options.packageSpec];
  if (options.canvas) {
    magicArgs.push("--canvas");
  }
  if (options.github) {
    magicArgs.push("--github");
  }

  if (platform === "win32") {
    return {
      command: "cmd",
      args: ["/c", "npx", ...magicArgs],
    };
  }

  return {
    command: "npx",
    args: magicArgs,
  };
}

export function buildCodexAddArgs(options, apiKey, platform = process.platform) {
  const magicCommand = buildMagicCommand(options, platform);
  return [
    "mcp",
    "add",
    options.serverName,
    "--env",
    `API_KEY=${apiKey}`,
    "--",
    magicCommand.command,
    ...magicCommand.args,
  ];
}

export function buildTomlConfig(options, apiKey, platform = process.platform) {
  const magicCommand = buildMagicCommand(options, platform);
  const escapedArgs = magicCommand.args.map((value) => tomlString(value)).join(", ");
  return [
    `[mcp_servers.${options.serverName}]`,
    `command = ${tomlString(magicCommand.command)}`,
    `args = [${escapedArgs}]`,
    "",
    `[mcp_servers.${options.serverName}.env]`,
    `API_KEY = ${tomlString(apiKey)}`,
  ].join("\n");
}

function tomlString(value) {
  return `"${String(value).replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`;
}

export function maskSecrets(value) {
  return String(value)
    .replace(/API_KEY=([^"\s]+)/g, "API_KEY=*****")
    .replace(/API_KEY\s*=\s*"[^"]*"/g, 'API_KEY = "*****"');
}

function run(command, args, options = {}) {
  return spawnSync(command, args, {
    encoding: "utf8",
    stdio: options.capture ? "pipe" : "inherit",
  });
}

function commandExists(command) {
  const checker = process.platform === "win32" ? "where" : "which";
  const result = run(checker, [command], { capture: true });
  return result.status === 0;
}

function getCodexMcp(serverName) {
  return run("codex", ["mcp", "get", serverName], { capture: true });
}

function removeCodexMcp(serverName, dryRun) {
  if (dryRun) {
    console.log(`dry-run: codex mcp remove ${serverName}`);
    return { status: 0 };
  }
  return run("codex", ["mcp", "remove", serverName]);
}

function printHelp() {
  console.log(`codex-21st-magic

Install the official 21st.dev Magic MCP server into OpenAI Codex.

Usage:
  codex-21st-magic install --api-key <key> [--canvas] [--github]
  codex-21st-magic status [--server-name magic]
  codex-21st-magic doctor
  codex-21st-magic config --api-key <key> [--canvas] [--github]
  codex-21st-magic uninstall [--server-name magic]

Options:
  --api-key <key>       21st.dev Magic API key. Also reads API_KEY,
                        TWENTY_FIRST_API_KEY, MAGIC_API_KEY, API_KEY_21ST.
  --server-name <name>  Codex MCP server name. Default: magic.
  --package <spec>      Magic npm package spec. Default: @21st-dev/magic@latest.
  --beta                Use @21st-dev/magic@beta.
  --canvas              Pass Magic's --canvas runtime flag.
  --github              Pass Magic's --github runtime flag and enable --canvas.
  --force, -f           Replace an existing Codex MCP entry with the same name.
  --dry-run             Print what would be executed.
`);
}

function printToolInventory() {
  console.log("Magic MCP tools exposed by @21st-dev/magic:");
  for (const tool of MAGIC_TOOLS) {
    console.log(`  - ${tool}`);
  }
}

function doctor() {
  const checks = [
    ["node", true],
    ["npx", commandExists("npx")],
    ["codex", commandExists("codex")],
  ];

  let ok = true;
  for (const [name, passed] of checks) {
    console.log(`${passed ? "ok" : "missing"}  ${name}`);
    ok = ok && passed;
  }

  const codexVersion = run("codex", ["--version"], { capture: true });
  if (codexVersion.status === 0) {
    console.log(`codex  ${codexVersion.stdout.trim()}`);
  }

  printToolInventory();
  return ok ? 0 : 1;
}

function status(options) {
  const result = getCodexMcp(options.serverName);
  if (result.status !== 0) {
    console.log(`Codex MCP server '${options.serverName}' is not configured.`);
    return 1;
  }

  console.log(maskSecrets(result.stdout.trim()));
  printToolInventory();
  return 0;
}

function install(options, env) {
  if (!commandExists("codex")) {
    throw new Error("Codex CLI was not found on PATH. Install OpenAI Codex first.");
  }
  if (!commandExists("npx")) {
    throw new Error("npx was not found on PATH. Install Node.js/npm first.");
  }

  const apiKey = resolveApiKey(options, env);
  if (apiKey === PLACEHOLDER_API_KEY) {
    console.warn("No API key provided. Installing with YOUR_API_KEY placeholder.");
  }

  const existing = getCodexMcp(options.serverName);
  if (existing.status === 0) {
    if (!options.force) {
      throw new Error(
        `Codex MCP server '${options.serverName}' already exists. Re-run with --force to replace it.`
      );
    }
    const removed = removeCodexMcp(options.serverName, options.dryRun);
    if (removed.status !== 0) {
      throw new Error(`Failed to remove existing Codex MCP server '${options.serverName}'.`);
    }
  }

  const addArgs = buildCodexAddArgs(options, apiKey);
  console.log(maskSecrets(`codex ${addArgs.join(" ")}`));

  if (options.dryRun) {
    console.log("\nManual config equivalent:\n");
    console.log(maskSecrets(buildTomlConfig(options, apiKey)));
    return 0;
  }

  const added = run("codex", addArgs);
  if (added.status !== 0) {
    throw new Error(`Failed to add Codex MCP server '${options.serverName}'.`);
  }

  console.log(`\nInstalled '${options.serverName}'. Restart Codex to load the MCP server.`);
  return 0;
}

function uninstall(options) {
  const existing = getCodexMcp(options.serverName);
  if (existing.status !== 0) {
    console.log(`Codex MCP server '${options.serverName}' is not configured.`);
    return 0;
  }

  const removed = removeCodexMcp(options.serverName, options.dryRun);
  if (removed.status !== 0) {
    throw new Error(`Failed to remove Codex MCP server '${options.serverName}'.`);
  }
  console.log(`Removed '${options.serverName}'. Restart Codex if it was running.`);
  return 0;
}

export async function runCli(argv, env = process.env) {
  const options = parseArgs(argv);

  if (options.help || options.command === "help") {
    printHelp();
    return;
  }

  if (options.command === "doctor") {
    process.exitCode = doctor();
    return;
  }

  if (options.command === "status") {
    process.exitCode = status(options);
    return;
  }

  if (options.command === "config") {
    const apiKey = resolveApiKey(options, env);
    console.log(buildTomlConfig(options, apiKey));
    return;
  }

  if (options.command === "install") {
    process.exitCode = install(options, env);
    return;
  }

  if (options.command === "uninstall" || options.command === "remove") {
    process.exitCode = uninstall(options);
    return;
  }

  throw new Error(`Unknown command: ${options.command}`);
}
