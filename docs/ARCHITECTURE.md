# Architecture

## Scope

Coding Master 0.1.0 is one DSH bundle package with two halves:

- a Host entry (`index.js` plus `lib/`) that owns the registry, discovery,
  caching, system-prompt contribution, agent tool, and RPC; and
- a Web client entry (`client.js`) that adds a root-scoped main panel and a
  sidebar entry through DSH slots.

The plugin has no runtime npm dependencies. It uses DSH services through
`ctx` and ships plain ESM/dynamic-loader code.

## Module map

| File | Responsibility |
|---|---|
| `index.js` | Validates config, loads the foundation, creates the service, registers the prompt section, `coding_master` tool, and `/coding-master` RPC channel. |
| `lib/registry.js` | Frozen, localized registry of three categories and 13 tools, including fixed command names and docs/setup hints. |
| `lib/detector.js` | Pure helpers plus `probeTool` and `scanTools`: resolve a registered command, run its fixed version flag through `ctx.subprocess`, bound output, and normalize results. |
| `lib/foundation.js` | Loads and validates `starter/index.json`, all guide files, and `starter/foundation.md`; rejects paths outside `starter/`. |
| `lib/service.js` | TTL cache, shared in-flight scan, normalized overview payload, and guide lookup shared by the tool and panel. |
| `lib/rpc.js` | Small authenticated RPC vocabulary for the panel: input validation, failure shaping, and calls into the service. |
| `lib/tool.js` | Raw `coding_master` ToolDefinition: argument validation, overview/guide projections, output declaration, and execution. |
| `client.js` | Self-registering dynamic Web factory: dictionaries, slots, React page, local markdown renderer, icon. |
| `starter/` | Adapted guides, index, prompt foundation, and upstream attribution. |
| `scripts/validate.mjs` | Static/runtime validation of manifest, exports, metadata, icon, registry, and foundation. |
| `scripts/build.mjs` | Copies the runtime package into `dist/coding-master` after validation and writes a hash manifest. |

## Activation and lifecycle

The Host entry declares `inject = ['tools', 'systemPrompt', 'connection', 'subprocess']`.
On activation it:

1. validates the top-level config with `normalizeConfig`;
2. reads the package version and loads `starter/` synchronously (a malformed
   foundation fails activation loudly);
3. creates a per-activation `AbortController` whose disposal cancels scans;
4. creates the shared service;
5. registers `systemPrompt.section` at order 700 when `injectFoundation` is
   true;
6. registers the `coding_master` tool;
7. registers a Connection RPC channel at `/coding-master`.

All registrations are made through the plugin `ctx`, so Cordis removes them
when the plugin unloads. The RPC channel is mounted by DSH Connection on the
authenticated browser transport, including Desktop's static shell carrier.

## Data flow

```text
sidebar click -> main slot key "coding-master"
                         |
                         v
             ctx.connection.rpc.call('/coding-master', endpoint, payload)
                         |
                  DSH auth + RpcId envelope
                         |
                         v
                 createRpcHandler()
                    |              |
            overview service     guide lookup
                    |
              TTL cache / shared in-flight scan
                    |
               ctx.subprocess
          resolveExecutable + fixed "--version"
                    |
          detected | missing | error
```

The `coding_master` agent tool calls the same `overview` and `guide` service
methods. It is hosted independently of the user's current execution-host
selection because its data is the local toolbox state owned by this Host.

## Discovery contract

Each registry row has a single `command` (for example `claude` or `rg`).
Discovery never accepts a command, argument, path, or URL from the model, the
browser, or a scanned tool's output.

For each registered row:

1. `subprocess.resolveExecutable(tool.command, undefined, signal)` resolves a
   bare PATH name or verifies an absolute path.
2. An ordinary not-found failure becomes `missing`; provider failures become
   `error`.
3. The static version args (default `["--version"]`) run in `ctx.subprocess.spawn`
   with `stdin: ignore`, collected stdout capped at 4096 bytes, collected
   stderr capped at 2048 bytes, and a per-tool timeout.
4. On Windows, resolved `.cmd`/`.bat` shims go through the system command
   processor because scripts are not executable images. The resolved
   executable and fixed flag are the only tokens placed in that argv.
5. Exit code 0 yields `detected` with a parsed version (or `null` when output
   has no version-like token). Non-zero exit, spawn failure, or timeout yields
   `error`. Every handle is terminated and joined in a `finally` block.

Tool stdout, stderr, and errors are stripped of ANSI/control sequences and
bounded before entering the cache or payload. The registry is scanned in
parallel; result order is restored to registry order before publishing.

A scan snapshot is reused while `now < expiresAt`. `refresh: true` starts a
new scan unless one is already in flight. Concurrent callers join the same
in-flight scan. Each caller may stop waiting through its own `AbortSignal`;
the shared scan itself is cancelled only when the plugin unloads. A malformed
or partial scan result is rejected rather than published.

## Payload and RPC

`overview` is a POST endpoint on the `/coding-master` Connection RPC channel:

- request: `{}` or `{ "refresh": boolean }`;
- success: `{ ok: true, value: Overview }`;
- failure: `{ ok: false, error: { code: "coding-master/<kind>", message, details } }`.

The public overview contains:

- `plugin`: `{ name, version }`;
- `summary`: `{ total, detected, missing, errors }`;
- `categories`: ordered id/name/count rows;
- `tools`: registry definition plus `status`, `executable`, `version`, `error`;
- `foundation`: version, upstream provenance, prompt-active flag, and guide
  summaries (without full bodies);
- `scannedAt` and `cache: { hit, ttlMs, expiresAt }`.

`guide` accepts only `{ "id": string }` and returns one public guide
`{ id, kind, title, summary, markdown, truncated }`. Unknown ids return
`coding-master/guide_not_found`; unknown fields or missing ids return
`coding-master/invalid_request`; unknown endpoints return
`coding-master/not_found`.

The browser never supplies filesystem paths. DSH WebServer/Connection enforces
the route's `required` authentication; only the owner peer can reach the
route. The private RPC handler always returns a result envelope instead of
throwing across the wire.

## Client composition

`client.js` calls `window.__ModuleLoader__.load({ id: 'coding-master', factory })`.
The factory returns `inject: ['slots', 'connection', 'locale']` and registers:

- dictionaries under the `coding-master` locale namespace (Chinese + English);
- `main` key `coding-master` -> the page component;
- `sidebar.panellist` id `coding-master`, order 5 -> the icon component and a
  localized `label` thunk.

The page reads locale state with `useSyncExternalStore` on `ctx.locale`, so
switching language updates labels and content without a reload. It calls the
RPC channel through `ctx.connection.rpc.call`; it never uses a second HTTP
server, direct DOM access outside its React tree, or an iframe.

Style is a component-owned `<style>` element using only the DSH theme tokens
listed by the installed Theme service (background layers, borders, brand,
labels, and state colors). No literal color is used in the panel CSS, and the
layout responds at 840px and 560px with reduced-motion handling. Text is
rendered through React nodes from a small Markdown subset parser; raw HTML
and remote Markdown resources are not fetched or injected.

## Foundation pack

`starter/index.json` lists guides with stable ids, kind (`rule` or
`playbook`), localized title/summary, and a relative Markdown path. The loader
checks that every resolved path stays inside `starter/` and is a regular
non-empty file. Guides over 24,000 characters are truncated with an explicit
marker. The compact English `foundation.md` must be at most 4,000 characters.

The system-prompt section is named `coding-master:foundation`, order 700
(between DSH's team policy and built-in tool guidance), and contains no
per-process paths or scan results. Detection output and guide bodies enter
only through tool/panel calls, so the stable prompt section does not churn the
model prefix each time the user rescans.

Attribution and the upstream MIT license are in `starter/THIRD_PARTY_NOTICES.md`
and at the repository root. The pinned upstream commit is recorded in the
index and never inferred at runtime.

## Added or changed configuration

The bundle patch inserts one row with an empty config. The Host entry validates
these optional top-level fields manually:

| Field | Default | Bounds | Effect |
|---|---|---|---|
| `injectFoundation` | `true` | boolean | Adds the compact foundation section to the system prompt. The tool and panel remain available when false. |
| `detectionTimeoutMs` | `3000` | integer 250..10000 | Per-tool version-probe timeout. |
| `cacheTtlSeconds` | `60` | 0..3600 | How long a completed scan is reused before the next non-forced overview triggers a scan. `0` means always re-probe. |

The plugin writes no configuration and never edits `cordis.patch.yml` or
`~/.claude`. There is no `Config` schema export yet, so these fields are
changed by an advanced user in the profile's config layer, not through a
generated form.

## Extension point for new tools

To add a tool in 0.1.x:

1. add a frozen localized entry to `lib/registry.js` with a unique `id`,
   category, command, description, docs URL, and either `installCommand` or an
   `installNote`;
2. if its version flag differs from `--version`, add a static `versionArgs`
   array using only short/long flag tokens;
3. add it to the expected tool count in `scripts/validate.mjs` and the
   registry test;
4. run validation/tests and rebuild.

Do not add shell snippets, environment probing, arbitrary URLs, or automatic
installation behavior to the detection path. The 0.2 adapter contract in
`docs/ROADMAP.md` is the intended place for richer per-tool actions.
