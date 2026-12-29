# Safe use

Use a clean disposable runner without secrets. Grant read access only. Avoid pull_request_target with untrusted changes. Allow registry access only for approved dependencies. Scan does not run examples. It installs imports and peers with npm lifecycle scripts disabled. This reduces risk without isolating package resolution, Git or the compiler. Dependency names are visible to the registry. Treat every URL, npm configuration, output path and report as trusted input. Never scan a private package name against a public registry without permission.

Review Markdown and JSON before sharing. Reports can include the original code. Redact sensitive material and use private vulnerability reporting on GitHub if available. Never post credentials in an issue.
