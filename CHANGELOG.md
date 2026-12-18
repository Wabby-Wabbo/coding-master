# Changelog

All notable changes to Coding Master are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
semantic versioning.

## [0.1.0] - 2026-12-18

### Added

- A DSH bundle named `coding-master` with a Host plugin and a Web client panel.
- A static, localized registry of 13 coding tools in three categories: AI
  coding agents, code intelligence, and delivery toolchain.
- Read-only discovery: resolve registered commands, run their fixed version
  flag with a timeout and bounded output, and report `detected`, `missing`, or
  `error` without installing or launching tools.
- A cached overview shared by the authenticated `/coding-master` RPC channel
  and the `coding_master` agent tool (`overview`, `refresh`, `guide`).
- A left-sidebar **Coding Master** panel with summary metrics, search,
  category filters, tool cards, setup hints with copy action, documentation
  links, and an on-demand guide reader.
- 16 foundation guides adapted from `deepseek-claude-code-starter`: seven
  rules and nine role playbooks, with bilingual index metadata and a pinned
  upstream commit.
- An optional compact system-prompt section (`coding-master:foundation`) that
  can be disabled with `injectFoundation: false`.
- Bilingual Plugin Manager metadata and an original `</>`-style icon.
- Validation, build staging, and tests using only Node.js built-ins.

### Changed

- Replaced Claude Code-specific hooks, frontmatter, tool allowlists, slash
  commands, automatic git snapshots, and hard-coded model claims with
  DSH-native guidance and explicit, authorized workflow steps.
- Made testing, coverage, immutability, and code-size guidance risk-based and
  project-convention-aware.

### Security

- RPC input accepts only the documented endpoint payload fields; guide lookup
  reads only files listed by the package index and rejects path traversal.
- The plugin reads no credentials and does not touch `~/.claude`, existing
  tool configuration, or the user's profile files.

[0.1.0]: https://github.com/Wabby-Wabbo/coding-master/releases/tag/v0.1.0
