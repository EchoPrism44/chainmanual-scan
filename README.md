# ChainManual Scan

Free and open source · Apache 2.0 · v0.1.0 release candidate by Vivek Mishra

The repository and existing command remain `docs-check`. The new CLI alias is `chainmanual-scan`. No model key is needed. ChainManual Fix is a separate private beta.

## Try the candidate

Use Node 22 or 24 and npm. From a checkout of this branch run:

```sh
npm ci --ignore-scripts
npm test
node src/cli.mjs test/fixtures/docs --exclude 'legacy/**' --fail-on never
```

Read `docs-check-report/report.md` or pass `report.json` to an authorized Fix operator with the same docs revision. Fix rechecks the source and dependency versions before proposing drafts. Review the diff, run Scan again and test behavior before accepting an edit.

An exit status of 1 means your quality gate failed. Status 2 indicates a CLI error. A missing package needs investigation even if the run exited successfully. See [safe use](SECURITY.md).

## What Scan checks

Find the JavaScript and TypeScript examples in your docs that no longer work with the packages your developers install today.

Code blocks in Markdown aren't tests. Nothing runs them when your SDK changes, or when a library your guides use ships a new major version. So they go stale quietly, and the first person to notice is a developer whose copy-pasted quickstart just failed.

ChainManual Scan pulls every JS/TS code block out of your Markdown and MDX files, installs the packages each one imports, and type-checks it with the TypeScript compiler. Broken examples show up as errors on the exact line of the docs file.

```
::error file=docs/quickstart.md,line=23,title=Option no longer accepted::'publicClient' does not exist in type 'GetContractParameters<...>'
```

## Why run it on a schedule

Most docs checks run when the docs change. But a lot of examples break when nothing in your repo changed at all: a package you import ships a breaking release, and every guide that uses it is now wrong.

ChainManual Scan installs the **latest published version** of every package your examples import, including other projects' packages like wagmi, ethers or a login SDK. Run it weekly and you'll hear about those breaks within days, not when a developer gives up on your quickstart.

## GitHub Actions after the v0.1.0 release

Add `.github/workflows/docs-check.yml` to your docs repository:

```yaml
name: Docs check
on:
  pull_request:
    paths: ["docs/**"]
  schedule:
    - cron: "17 6 * * 1" # every Monday
  workflow_dispatch:

jobs:
  check:
    permissions:
      contents: read
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: EchoPrism44/docs-check@v0.1.0
        with:
          path: docs
```

A fuller version, which also keeps the report as a download, is in [examples/docs-check.yml](examples/docs-check.yml).

## Options

| Input | Default | What it does |
| --- | --- | --- |
| `path` | `docs` | Folder (or single file) with your Markdown/MDX docs. |
| `pins` | | Check some packages against a set version or range, one per line: `viem=2.21.0` |
| `versions-from` | | A `package.json` to take versions from. Use this to check against the versions you support instead of the latest. |
| `exclude` | | Files to leave out, one glob per line, relative to `path`: `versioned_docs/**` |
| `fail-on-empty` | `false` | Set to `true` to fail when zero examples are checkable, even with `fail-on: never`. Both reports are still written. |
| `fail-on` | `broken` | `broken`: fail when an example is broken. `review`: also fail on examples that need a look. `never`: report only. |
| `report-dir` | `docs-check-report` | Where `report.md` and `report.json` are written. |
| `node-version` | `22` | Node.js version. |

Outputs: `broken`, `review`, `passed`, `checked`.

## Skipping a block on purpose

Some blocks aren't meant to stand alone. Mark them and they're left out:

````md
```ts skip-check
const client = createClient({ ... })
```
````

Or put a comment on the line above the block:

```md
<!-- docs-check: skip -->
```

In MDX, use `{/* docs-check: skip */}`.

## How results are sorted

Scan checks both Bundler and NodeNext in ESM mode. Each profile compares loose and strict checks to filter nullability noise. Errors unique to one profile, injected browser wallets and bundler environment types need review. Each profile adds compiler work. Scan does not read your application tsconfig.


| Result | Meaning |
| --- | --- |
| **Broken** | The example uses an import, function or option that doesn't exist, or doesn't fit, in the installed package. Shown as an error. |
| **Needs review** | Something's off, but it could be on purpose: for example a migration guide showing the old code. Shown as a warning. |
| **Fragment** | No imports, and it leans on code shown elsewhere on the page. Not judged alone. |
| **OK** | Type-checks cleanly. |

Errors that only come from strict mode ("this might be undefined"), imports of your own local files, and placeholder calls like `init({ /* ... */ })` aren't counted as breaks.

## Running checks safely

Use a disposable runner with read-only permissions and no secrets. The scanner
sends package names to npm and downloads dependencies with lifecycle scripts
disabled. Only scan examples whose package names can be shared with the registry.
Use registry names and tags or semver ranges for pins. Packages that require
install scripts may need manual review.

## What it doesn't do

- **It doesn't run your examples.** A pass means no retained diagnostics in either compiler profile. It doesn't prove the code does what the page says at runtime. In our own checks most flagged examples were real breaks, but not all of them, so give each one a quick look before acting on it.
- It only reads JavaScript and TypeScript, for now.
- It needs the packages to be on the public npm registry.

## Run it locally

```bash
git clone https://github.com/EchoPrism44/docs-check
cd docs-check && npm ci --ignore-scripts
node src/cli.mjs ../your-docs-repo/docs
```

Run `node src/cli.mjs --help` for every option.

## Want the broken examples fixed?

ChainManual offers independent documentation audits starting at $149. Writing, remediation and maintenance are quoted separately. See the [independent case studies](case-studies/README.md).

## License

Apache 2.0. See [LICENSE](LICENSE).
