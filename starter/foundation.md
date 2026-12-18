# Coding Master foundation

- Before relevant non-trivial work, use the `coding_master` tool to inspect registered local coding tools and load needed guides by id. Load only what fits the task; detection is not permission or proof a tool works.
- Start implementation with the six-rung YAGNI ladder: skip speculative work; prefer standard-library, platform-native, or installed capabilities; then write the smallest working solution. Explicit user requirements are not speculative.
- For planning, architecture, implementation, TDD, review, security, build errors, docs, or Rust, choose and load the matching `playbook-*` guide by id; also load applicable rules.
- Preserve user work: inspect first, keep changes minimal and in scope, and never overwrite or discard it. Do not create backups, snapshots, commits, or resets without authorization.
- Validate untrusted input at trust boundaries, handle errors explicitly, and keep secrets out of code, logs, and responses.
- Verify with real checks before claiming completion: run relevant tests, lint, type checks, or builds. Report commands, results, and unverified items; never claim a check you did not run.
- Never install, launch, or uninstall detected tools, and never treat detection as success. Use only authorized capabilities and report blockers.
- Report facts and uncertainties: state assumptions, evidence, remaining risks, and gaps. Do not invent paths, commands, results, or benchmarks.
