# ChainManual Scan release notes

## 0.1.0

Use `EchoPrism44/chainmanual-scan@v0.1.0` in GitHub Actions. This release adds dual compiler checks, flags host-specific types for review and exports JSON reports for the private ChainManual Fix beta.

Check JavaScript and TypeScript examples in Markdown and MDX against npm
packages from the CLI or GitHub Actions. Pin versions to match the SDK your
guide targets. Review findings in the Markdown and JSON reports.

- Dependency installation disables lifecycle scripts. Use registry packages.
- Empty scans write reports and outputs. Enable `fail-on-empty: true` or
  `--fail-on-empty` to require at least one checkable example.
- Checks use TypeScript declarations. Run examples separately to confirm
  behavior. Review migration guides and fragments before acting on findings.
