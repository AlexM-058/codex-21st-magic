# codex-21st-magic

Install the official [21st.dev Magic MCP](https://github.com/21st-dev/magic-mcp)
server into [OpenAI Codex](https://platform.openai.com/docs/docs-mcp).

This is a Codex connector/installer. It does not replace or fork Magic. It
configures Codex to run the official `@21st-dev/magic` MCP server through
`npx`, the same package used by the 21st.dev integrations for other clients.

## What You Get

The official Magic MCP server exposes:

- `21st_magic_component_builder`
- `21st_magic_component_inspiration`
- `21st_magic_component_refiner`
- `logo_search`

This connector wires those tools into Codex with:

- API key support through Codex MCP env config
- `--canvas` support
- `--github` support
- `latest`, `beta`, or custom Magic package spec
- status, doctor, manual config, and uninstall commands

## Install Magic In Codex

```bash
npx codex-21st-magic install --api-key 21st_your_key_here
```

Then restart Codex.

If you already have a `magic` MCP entry and want to replace it:

```bash
npx codex-21st-magic install --api-key 21st_your_key_here --force
```

## Canvas And GitHub Mode

Magic supports a canvas flow:

```bash
npx codex-21st-magic install --api-key 21st_your_key_here --canvas --force
```

GitHub mode implies canvas mode because the upstream Magic server only uses
GitHub repository context inside the canvas path:

```bash
npx codex-21st-magic install --api-key 21st_your_key_here --github --force
```

## Status

```bash
npx codex-21st-magic status
```

## Doctor

```bash
npx codex-21st-magic doctor
```

Checks for `node`, `npx`, and `codex`, then prints the known Magic MCP tool
inventory.

## Manual Config

Print a `~/.codex/config.toml` snippet:

```bash
npx codex-21st-magic config --api-key 21st_your_key_here
```

Example output:

```toml
[mcp_servers.magic]
command = "npx"
args = ["-y", "@21st-dev/magic@latest"]

[mcp_servers.magic.env]
API_KEY = "21st_your_key_here"
```

## Uninstall

```bash
npx codex-21st-magic uninstall
```

## API Key Sources

The installer reads the API key from the first available source:

1. `--api-key`
2. `API_KEY`
3. `TWENTY_FIRST_API_KEY`
4. `MAGIC_API_KEY`
5. `API_KEY_21ST`

If no key is provided, the CLI installs a `YOUR_API_KEY` placeholder so users can
edit the Codex config manually.

## Options

```text
--api-key <key>       21st.dev Magic API key
--server-name <name>  Codex MCP server name, default: magic
--package <spec>      Magic npm package spec, default: @21st-dev/magic@latest
--beta                Use @21st-dev/magic@beta
--canvas              Pass Magic's --canvas runtime flag
--github              Pass Magic's --github runtime flag and enable --canvas
--force, -f           Replace an existing Codex MCP entry with the same name
--dry-run             Print what would be executed
```

## Development

```bash
npm test
node bin/codex-21st-magic.js doctor
```

## Relationship To 21st.dev

This project is an independent Codex connector for the official 21st.dev Magic
MCP package. It is not an official 21st.dev package.

