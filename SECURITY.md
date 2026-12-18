# Security policy

## Supported versions

Security fixes are applied to the latest `0.1.x` release line while the project is in its initial development phase.

## Reporting a vulnerability

Please report suspected vulnerabilities privately. If this repository offers **Security → Report a vulnerability** (GitHub private vulnerability reporting), use that form. Otherwise, contact the repository owner privately through the contact details on their GitHub profile. Do not open a public issue containing exploit details, tokens, private paths, or other sensitive data.

Include:

- the affected Coding Master and DSH versions;
- the operating system and the relevant configuration;
- a minimal reproduction or proof of impact;
- any suggested mitigation.

You can expect an initial acknowledgement when the report is reviewed. Please allow time for a fix and coordinated disclosure before publishing details.

## Scope and security model

Coding Master 0.1.x is a local DSH plugin with no runtime npm dependencies.

- Discovery runs `resolveExecutable` for a fixed registry command and invokes that executable with a fixed version flag (currently `--version`). It never accepts command names, arguments, paths, or URLs from the model or the browser.
- Discovery is intentionally limited to tools the DSH host environment resolves on its own PATH. A compromised executable reachable under a registered command name can run with the user's privileges, just as it could from a terminal; review your PATH and installed tools if that trust boundary matters to you.
- The Web panel uses DSH Connection's authenticated `/coding-master` RPC channel. The plugin does not mount an anonymous network listener, send telemetry, read credentials, or write another tool's configuration.
- Guide lookup reads only files listed in the packaged `starter/index.json`; path traversal and arbitrary file reads are rejected.
- The plugin does not install, upgrade, launch, or delegate work to an external coding agent in 0.1.x. Proposals that add such actions must specify explicit user consent, argument preview, cancellation, and cleanup.

General DSH vulnerabilities should be reported to the DeepSeek Harness maintainers through their own security process.
