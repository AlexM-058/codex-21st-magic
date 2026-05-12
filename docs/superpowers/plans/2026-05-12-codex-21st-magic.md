# Codex 21st Magic Connector Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and publish a small npm-compatible CLI that installs the official 21st.dev Magic MCP server into Codex.

**Architecture:** Keep the connector as a thin wrapper around `codex mcp add/get/remove`. All Magic behavior stays in the official `@21st-dev/magic` MCP server.

**Tech Stack:** Node.js ESM, Node built-in test runner, no runtime dependencies.

---

### Task 1: Audit Existing Behavior

**Files:**
- Create: `docs/AUDIT.md`

- [x] Confirm official installer support matrix from `21st-dev/cli`.
- [x] Confirm Magic MCP tool inventory from `21st-dev/magic-mcp`.
- [x] Confirm Codex MCP command shape from `codex mcp add --help`.
- [x] Document parity and intentional Codex-specific differences.

### Task 2: Implement CLI

**Files:**
- Create: `package.json`
- Create: `bin/codex-21st-magic.js`
- Create: `src/cli.js`

- [x] Add package metadata and `codex-21st-magic` bin entry.
- [x] Implement argument parsing for `install`, `status`, `doctor`, `config`, and `uninstall`.
- [x] Build Codex MCP add args with `API_KEY` env and official Magic package args.
- [x] Support `--canvas`, `--github`, `--beta`, custom package, custom server name, dry-run, and force replacement.
- [x] Mask API keys in output.

### Task 3: Verify Behavior

**Files:**
- Create: `test/cli.test.js`

- [x] Test argument parsing.
- [x] Test Magic command generation across Unix and Windows.
- [x] Test Codex MCP command generation.
- [x] Test manual TOML generation.
- [x] Test secret masking.

### Task 4: Documentation

**Files:**
- Create: `README.md`
- Create: `LICENSE`
- Create: `.gitignore`

- [x] Explain what the connector does and does not do.
- [x] List official Magic tools.
- [x] Document install, status, doctor, config, and uninstall commands.
- [x] Include manual config fallback and security notes.

### Task 5: Publish To GitHub

**Files:**
- Modify: repository metadata

- [ ] Initialize git repo.
- [ ] Run tests.
- [ ] Create public GitHub repository.
- [ ] Push `main`.

