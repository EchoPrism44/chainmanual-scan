# ChainManual Scan release notes

## 0.1.0 (unreleased)

Formerly docs-check. The GitHub repository, action inputs, skip comments, report paths and old CLI alias remain compatible. Added dual compiler checks, host-type review and a JSON handoff to the private Fix beta.

Check JavaScript and TypeScript examples in Markdown and MDX against npm
packages from the CLI or GitHub Actions. Pin versions to match the SDK your
guide targets. Review findings in the Markdown and JSON reports.

- Dependency installation disables lifecycle scripts. Use registry packages.
- Empty scans write reports and outputs. Enable `fail-on-empty: true` or
  `--fail-on-empty` to require at least one checkable example.
- Checks use TypeScript declarations. Run examples separately to confirm
  behavior. Review migration guides and fragments before acting on findings.
