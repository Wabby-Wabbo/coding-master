# Verification record

Date: 2026-12-18 (Asia/Shanghai)
Environment: Windows, DSH `0.3.0-rc.3` Desktop, Node `v24.20.0`, Chinese UI locale.

## Offline checks

- `node scripts/validate.mjs` — passed: 13 tools, 16 guides, manifest,
  metadata, icon, exports, and guide-path checks.
- `node --test --test-isolation=none test/client.test.mjs test/config.test.mjs test/detector.test.mjs test/foundation-tool.test.mjs test/service-rpc.test.mjs`
  — 28 tests passed, 0 failed.
- `node scripts/build.mjs` — staged the runtime package under
  `dist/coding-master` and wrote `dist/build-manifest.json`.
- `npm pack --pack-destination dist` — produced `coding-master-0.1.0.tgz`
  containing only the declared runtime files, docs, and license notices.

The tests cover:

- version parsing, control-character cleanup, Windows shim argv selection,
  missing/error/timeout/aborted probes, handle cleanup, and scan ordering;
- cache hits/expiry/forced refresh, shared in-flight scans, caller
  cancellation, malformed scan rejection, and RPC validation/failures;
- the real 16-guide foundation load, path-escape rejection, registry metadata,
  model-facing overview rendering, and `coding_master` tool dispatch;
- client factory/loader identity, dictionary parity and key coverage,
  theme-token-only CSS, slot registration, and a rendered loading-state test
  that depends on correctly bound locale snapshot access.

## Live DSH checks

Installed with `plugin_manager install_bundle`, target `C:\dsh`:

- result: bundle `coding-master` `0.1.0`, enabled, source `link:C:\dsh`,
  `application: "applied"`, no warnings;
- `cordis_inspect` confirmed `sidebar.panellist` occupant `coding-master`
  (order 5, active) and a `main` occupant keyed `coding-master`;
- installed plugin row `include:coding-master` is active; config schema is
  reported absent because the bundle intentionally exports no `Config`
  schema;
- the Host system-prompt section and `coding_master` tool became available
  during the session, and reloads through `set_plugin` returned
  `application: "applied"` without warnings.

Agent tool checks:

- `overview` / `refresh` scanned 13 registered tools on this machine and
  reported **1 detected** (`npm` `11.19.0`), **12 not detected**, **0 check
  errors**;
- `guide` returned the adapted `playbook-code-reviewer` guide body;
- after a reload, `overview` returned the cached 16-guide foundation and
  `npm 11.19.0`.

Web/Desktop panel checks in the live DSH window (through its accessibility
tree and real UI automation):

- clicking the sidebar **Coding Master** button opened the main panel; the
  hero, five summary metrics, 13 tool cards, 16 guide links, status pills,
  setup hints, and docs links rendered;
- scanning state showed the disabled **扫描中…** button, then updated the
  last-scan time and kept `npm 11.19.0` detected;
- the **交付工具链** filter reduced visible cards from 13 to 5 (Git, GitHub
  CLI, npm, pnpm, uv); search `GitHub` reduced the visible card and chip
  counts to 1/0/0/1;
- switching to **工程底座** auto-loaded `rule-yagni` with its Markdown table
  and lists; selecting the code-reviewer playbook replaced the guide body
  and id;
- the compact-foundation badge/hint, language note, upstream link, and
  **更换指南** control rendered;
- a relative guide link in `rule-code-quality` (`代码审查者`) loaded
  `playbook-code-reviewer`; focus moved to the new guide heading, and
  **更换指南** returned focus to the active guide picker button;
- the previously viewed `wander` conversation was restored after testing.

## GitHub publication checks

- Repository: [Wabby-Wabbo/coding-master](https://github.com/Wabby-Wabbo/coding-master)
  — public, default branch `main`, Issues enabled, topics set.
- GitHub Actions workflow `.github/workflows/ci.yml` runs `npm ci`,
  `npm run check`, `npm run build`, `npm pack`, and artifact upload on
  **Ubuntu and Windows with Node.js 24** using the current major versions of
  `actions/checkout`, `actions/setup-node`, and `actions/upload-artifact`.
- CI run [50258984352](https://github.com/Wabby-Wabbo/coding-master/actions/runs/50258984352)
  — **success** (attempt 3, commit `e79b9c0`): both `Node 24.x on ubuntu-latest`
  and `Node 24.x on windows-latest` passed.
- An earlier matrix using Node.js 22 failed because that Node release does
  not support the explicit `--test-isolation=none` test flag. The project now
  declares Node.js `>=24`; the Node 24 matrix passed before and after that
  declaration.
- While the repository was private, GitHub refused to start new Action jobs
  on the account's billing/spending-limit check. After changing the
  repository to public, the failed workflow was rerun and passed. The
  Actions tab and repository remain public.
- Published tag and release: `v0.1.0`, with the tested
  `coding-master-0.1.0.tgz` and `build-manifest.json` as release assets.
- Working tree check: the tracked file list contains only the plugin,
  starter pack, docs, tests, and GitHub repository files; workspace-only
  research folders and build artifacts are ignored. A scan of tracked files
  found no GitHub tokens, private keys, or cloud access key literals.

## Defects found and corrected during verification

1. Passing `ctx.locale.getSnapshot` unbound to `useSyncExternalStore` crashed
   the `main` slot in the live page. It is now wrapped in bound callbacks and
   covered by a render test.
2. Windows `.cmd` detection first failed with `/s /c` quote-stripping and then
   timed out under the initial 1,500 ms default. The invocation now uses
   `cmd.exe /d /c` without `/s`, and the default timeout is 3,000 ms; live
   detection of `npm.CMD` succeeds.
3. The UX review findings were addressed: relative guide links and nested
   bullets, clearer prompt-mode copy, narrow-screen focus transfer and a
   return-to-picker control, visible search focus, live-region announcements,
   search-aware chip counts, context-bearing card control names, localized
   error fallbacks, and wrapping executable paths.

## Limits and unverified items

- **No screenshot was obtained.** CUA `getScreenshot()` repeatedly returned
  `WINDOW_CHANGED` for the large DSH Desktop window, including after a fresh
  window handle and background restore. Visual spacing, final computed
  contrast in light/dark themes, and actual narrow-viewport layout therefore
  remain visually unverified; the responsive CSS and reduced-motion rules
  were reviewed statically.
- The live window was exercised in Chinese only. English copy is covered by
  dictionary parity and client render tests, not by a live locale switch.
- Clipboard success/failure feedback was implemented and type-checked through
  the dictionary/render tests, but the actual clipboard was not overwritten
  during verification.
- No external coding agent was installed or launched; only `npm --version`
  (via `npm.cmd`) actually completed on this machine. Other registered
  commands were resolved as missing by the host environment.
- Linux/macOS probing and host-side runtime behavior were not live-tested;
  Windows was the only live DSH environment. Ubuntu and Windows offline CI
  checks passed on GitHub Actions.
- DSH logs contained the one slot-crash stack from the first client build;
  after the locale fix and subsequent reloads, no new `slot.crashed` entry
  appeared.
