# Third-Party Notices

## Upstream project

This foundation pack adapts rule and role guidance from **deepseek-claude-code-starter** by YuhaoLin2005:

- Repository: https://github.com/YuhaoLin2005/deepseek-claude-code-starter
- Commit: `051d8952dc7bb3f17b7d7af25d2bcc1be9049c94`
- Snapshot and adaptation date: 2026-12-18
- License: MIT

The upstream files `.claude/rules/*.md`, `.claude/agents/*.md`, `LICENSE`, and `ATTRIBUTIONS.md` were used as source material for this pack. These guides are **adapted, not copied verbatim**: their prose was rewritten and restructured, and environment-specific details were removed or generalized as described below.

## Upstream license

MIT License

Copyright (c) 2026 YuhaoLin2005

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Main changes in this adaptation

- Rewrote the guidance as Chinese-primary, self-contained Markdown guides with bilingual index metadata, and added a compact English foundation prompt for the plugin.
- Replaced Claude Code-specific role frontmatter, tool allowlists, and model references with DSH agent playbooks that are loaded on demand by guide id through `coding_master`.
- Removed Claude Code-specific hooks, slash-command triggers, automatic file backups and git snapshots, reset/rollback instructions, fixed interaction presets, and dogmatic universal coverage thresholds.
- Removed hardcoded model names, context-window sizes, reasoning-budget claims, fixed experience claims, and claims about model behavior.
- Made patterns, immutability, sizing heuristics, TDD, and coverage guidance context-dependent; added risk-based testing, trust-boundary security, bounded performance work, and explicit reporting of verification evidence.
- Did not copy upstream scripts, hooks, configuration, commands, skills, templates, screenshots, or other assets.

## Additional upstream acknowledgements

The upstream `ATTRIBUTIONS.md` contains further acknowledgements for projects and communities that informed its design. They are not reproduced here, and this pack does not include any related third-party assets. See the upstream repository for the full list; those acknowledgements do not imply endorsement of this adaptation.
