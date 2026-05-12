# Codex 21st Magic Connector Design

## Goal

Provide a small npm CLI that installs the official 21st.dev Magic MCP server
into OpenAI Codex with parity for the runtime capabilities exposed by Magic's
Claude/IDE setup.

## Scope

The connector configures Codex. It does not fork, proxy, or reimplement
`@21st-dev/magic`. This keeps users on the official Magic package and preserves
the four MCP tools exposed by that package:
`21st_magic_component_builder`, `21st_magic_component_inspiration`,
`21st_magic_component_refiner`, and `logo_search`.

## Commands

- `install` checks for `codex` and `npx`, resolves an API key, optionally
  removes an existing server when `--force` is present, then runs
  `codex mcp add`.
- `status` delegates to `codex mcp get` and prints the known Magic tool
  inventory.
- `doctor` checks local prerequisites and prints the tool inventory.
- `uninstall` delegates to `codex mcp remove`.
- `config` prints a manual `~/.codex/config.toml` snippet.

## Runtime Options

The connector supports the official Magic package launcher
`npx -y @21st-dev/magic@latest`, `--beta`, custom `--package`, `--canvas`, and
`--github`. The `--github` flag implies `--canvas`, matching the server's code
path where GitHub context is only used inside the canvas flow.

## Safety

API keys are masked in command output. The package is dependency-free and uses
Node built-ins only. Existing Codex MCP entries are not replaced unless the user
passes `--force`.

