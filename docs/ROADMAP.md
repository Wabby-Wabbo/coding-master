# Roadmap

This document describes direction, not shipped behavior. Only 0.1.0 is
implemented today.

## 0.1 — Foundation (current)

- Unified registry and read-only availability/version discovery for 13
  coding tools.
- Web sidebar panel and `coding_master` agent tool.
- Adapted starter guides and an optional compact system prompt.
- No automatic installation, upgrade, authentication, or generation of
  another coding agent.

## 0.2 — Integration adapters

Candidates, in priority order after validating real usage of 0.1:

1. Add an explicit per-tool adapter contract for launch intent, argument
   preview, and configuration location, while keeping discovery read-only by
   default.
2. Let the panel hand an allowed task to an installed coding agent only after
   the user confirms the command and target working directory.
3. Capture structured handoff notes and verification evidence without
   duplicating DSH Session truth.

A release candidate should first settle permission, cancellation, and output
ownership rather than adding more logos to the registry.

## 0.3 — Configuration bridges

- Inspect (not silently rewrite) existing Claude Code, Codex, Gemini CLI,
  OpenCode, and Aider configuration to show overlap with DSH settings.
- Translate selected MCP server definitions into DSH Connector drafts with a
  diff shown before any save.
- Optional import/export for the starter rules as project-local guidance.
- Never copy raw credentials between tool configuration formats.

## Later — Broader ecosystem

- User-defined registry entries from plugin config with the same bounded
  discovery rules.
- Additional tool categories and adapters driven by community contributions.
- Rich per-tool setup walkthroughs and diagnostics.

## Explicit non-goals for now

- Replacing DSH model selection, permissions, tool approval, or Session state.
- Running arbitrary model-supplied command strings for detection.
- Hidden background installs, silent credential reuse, or automatic git
  snapshots on the user's behalf.
