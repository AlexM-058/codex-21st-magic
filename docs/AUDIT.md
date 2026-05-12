# 21st.dev Magic MCP Audit

This project does not reimplement or vendor the Magic MCP server. It installs
the official `@21st-dev/magic` package into OpenAI Codex with equivalent runtime
configuration.

## Primary Sources Checked

- `21st-dev/magic-mcp` repository
- `@21st-dev/magic` npm metadata
- `21st-dev/cli` repository
- local `codex mcp add/get/remove` help output

## Official Magic MCP Tools

The current public Magic MCP server registers these tools:

- `21st_magic_component_builder` - opens the Magic generation flow and returns a component snippet plus shadcn/ui follow-up instructions.
- `21st_magic_component_inspiration` - calls Magic's `/api/fetch-ui` endpoint to fetch matching 21st.dev component inspiration.
- `21st_magic_component_refiner` - sends an existing component file plus refinement context to Magic's `/api/refine-ui` endpoint.
- `logo_search` - queries SVGL and returns logos as `TSX`, `JSX`, or raw `SVG`.

## Runtime Configuration To Preserve

The official server accepts:

- API key as `API_KEY` or `TWENTY_FIRST_API_KEY`
- `--canvas` to use the 21st canvas flow for new UI generation
- `--github` together with `--canvas` to create a temporary branch and pass repository context to canvas
- `DEBUG=true` to point Magic API calls at a local test server

For Codex, this connector installs the API key via Codex MCP env config:

```bash
codex mcp add magic --env API_KEY=... -- npx -y @21st-dev/magic@latest
```

Optional Magic flags are appended after the package:

```bash
codex mcp add magic --env API_KEY=... -- npx -y @21st-dev/magic@latest --canvas --github
```

## Intentional Differences From 21st's Official Installer

- The official installer writes JSON config files for clients such as Claude,
  Cursor, Windsurf, Cline, Witsy, and Enconvo.
- This connector uses `codex mcp add/remove/get` instead of editing
  `~/.codex/config.toml` directly.
- The API key is stored as a Codex MCP environment value instead of being passed
  as an `API_KEY="..."` positional argument.
- Existing Codex server entries are only replaced when `--force` is passed.

