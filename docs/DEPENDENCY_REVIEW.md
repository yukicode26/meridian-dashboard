# Development dependency review

**Current status: cross-spawn is remediated; two moderate development findings remain. See “Authorised remediation” below for the latest verification.**

## Historical review before remediation

Reviewed 2 December 2026 (Melbourne), after final human visual and functional approval. At that stage, read-only audit/registry checks; no packages, lockfile, source, configuration or installed dependencies changed. No `npm audit fix` or `--force` command was run.

## Fresh audit outcome

`npm audit --json`: **3 affected package entries: 1 critical, 2 moderate**. These include four underlying advisories (minimatch has two); glob also inherits minimatch's advisory. `npm audit --omit=dev --json`: **0 findings**. Raw results are saved as `verification/npm-audit-final.json` and `verification/npm-audit-production-final.json`.

The full audit exits 1 because findings remain; that is an unresolved security result, not a passed audit. The initial sandboxed request failed with DNS/network restrictions; approved read-only retry succeeded. Package paths were checked with `npm ls` and installed manifests. Severity below is npm/GitHub severity, not a recalculated project score.

## Findings and practical exposure

| Package and installed path | Severity | Practical risk and available fix |
| --- | --- | --- |
| `cross-spawn@7.0.6` via `eslint@10.15.0` | **Critical** | On Windows, crafted untrusted arguments passed to certain `.cmd`/`.bat` commands can execute unintended commands. The advisory excludes other platforms. Current development is macOS and CI is Ubuntu, so this specific Windows path does not apply there; future Windows developer environments still need the fix. Patched 7.x: **7.1.0**. ESLint requests `^7.0.6`, so a targeted transitive/lockfile update is within its declared range. See [maintainer advisory](https://github.com/advisories/GHSA-ghv9-86vm-4v8m). |
| `glob@13.0.7` via Storybook `@storybook/react-vite@10.6.8` -> `@joshwooding/vite-plugin-react-docgen-typescript@0.7.0` | **Moderate** | Crafted ignore patterns can consume excessive CPU while searching files. The installed docgen plugin passes include/exclude patterns to `globSync`. Those are repository/tool settings here, not invoice input; review of this path found no connection to browser-entered invoice fields. Malicious tool configuration/patterns could still disrupt local/CI builds. Advisory patch: **14.0.6**; the installed plugin's `^13.0.1` range does **not** admit it. See [glob advisory](https://github.com/advisories/GHSA-qxr8-q827-836c). |
| `minimatch@10.2.6` nested under that glob | **Moderate** | Two issues: excessive CPU/memory from pattern amplification, and `escape()` producing unexpectedly broad or narrow matches. The latter can defeat pattern-based inclusion/exclusion if a caller treats escaped untrusted text as literal. This review did not establish a reachable `escape()` exploit in Meridian. Fix amplification at **11.0.1+**, and both listed issues at **11.0.8+**. glob 13 requests `^10.2.2`, so a plain in-range update cannot reach those versions. See [amplification advisory](https://github.com/advisories/GHSA-g3hv-75wg-m249) and [escape advisory](https://github.com/advisories/GHSA-c859-jr93-m5j4). |

These are development tool paths, not an invoice-data attack path in the browser app. That reduces current application exposure; it does not remove risk to developer machines or builds. The reachability statements are project-specific inferences from installed source/configuration, not exploit testing or a complete security audit.

## Fix options — proposed only

1. Prioritise the small **cross-spawn 7.1.0** update in a separately authorised dependency change. It fits ESLint's range. Review the lockfile diff, confirm the resolved version with `npm ls`, repeat audits and run the existing full verification sequence. It was not installed or tested here.
2. Resolve glob/minimatch together through an upstream-supported Storybook/docgen migration where possible. Registry metadata confirms **docgen 0.9.1** uses `tinyglobby@^0.2.16` instead of glob, and advertises Vite 8 / TypeScript 6 compatible peer ranges. Installed Storybook requires docgen `^0.7.0`, so 0.9.1 is outside that range. Its peer compatibility alone does not prove compatibility with Storybook's internal integration.
3. An alternative is a narrowly scoped override to patched glob **14.0.6+** and resolved minimatch **11.0.8+**, or a scoped docgen migration. Both cross declared version ranges and need review/testing; neither is a drop-in fix proven by this task. glob 14.0.6 declares minimatch `^11.0.5`, so check the actual resolved minimatch rather than assuming every allowed resolution is patched.
4. Registry `@storybook/react-vite@latest` is 11.0.0 and has a changed direct dependency layout. This review did not validate its full transitive graph, migration, MCP integration or application compatibility. A wholesale latest/major upgrade is not recommended solely to clear the report without a separate plan.

npm reports `fixAvailable: true` for all three package entries, but that flag is not evidence that every fix respects current parent ranges or preserves behaviour. No automatic upgrade, audit fix, override, new dependency or advisory suppression was applied. Before any future dependency change, obtain human approval, then verify types, all tests/coverage, both builds, final lint, Storybook Docs/MCP and both themes. Existing approval of Meridian's design/functionality is not approval of these dependency changes.

## Authorised remediation — 2 December 2026 (current outcome)

This section supersedes the proposed-only status above. The earlier review and its three-finding snapshots remain historical evidence.

**Resolved:** cross-spawn **7.0.6 -> 7.1.2**, via ESLint 10.15.0's existing `^7.0.6` constraint. The user authorised targeted remediation. `npm update cross-spawn --ignore-scripts --no-fund` changed exactly one lockfile package entry; `package.json` is byte-identical to its pre-remediation version. No direct dependency, override, force flag or audit-fix command was added. Version 7.1.0 was verified as the patched minimum (Node >=8, same three dependency ranges); the in-range resolver selected 7.1.2, which has the same engine/dependency requirements. [Release 7.1.2](https://github.com/moxystudio/node-cross-spawn/releases/tag/v7.1.2) also fixes the Windows PATH/batch-directory regression introduced in 7.1.0. The installed version satisfies the parent range; a process-spawn smoke check on Node 24.22.1/macOS and `npm ls --all` both passed. Windows execution was not directly tested.

**Remaining:** full audit now reports **0 critical/high and 2 moderate package entries** (glob 13.0.7 and its minimatch 10.2.6). Production audit remains **0**. glob inherits minimatch issues, so the entries are related; three underlying advisories remain. Practical exposure remains development/Storybook file-pattern processing, not browser invoice input. Malicious patterns/configuration could cause resource exhaustion or incorrect matching; this is not an exploit-reachability proof.

**Why deferred:** fresh registry inspection of all Storybook 10 releases found the latest compatible-series patch, `@storybook/react-vite@10.6.10`, still requires docgen `^0.7.0`. The only published docgen 0.7 release is 0.7.0, which requires glob `^13.0.1`; latest glob 13 is 13.0.7 and requires minimatch `^10.2.2`. None reaches glob 14.0.6 or minimatch 11.0.8. Updating Storybook merely to 10.6.10 would therefore not fix these findings and was not applied. Docgen 0.9.1's tinyglobby migration is outside Storybook 10's declared range; Storybook 11 is a major migration. No compatibility-preserving parent fix was established, so forcing either path would violate the requested scope. No incompatible overrides were introduced. Revisit an upstream-supported dependency chain in a separately scoped update and verify Docs/MCP as well as tests before adopting it.

**Fresh post-update verification:** lint before/after builds, TypeScript, all 109 tests in 28 files (12.31s), coverage run (109 tests, 11.76s), application build, Storybook build and all 66 browser assertions passed. Coverage: statements 90.70%, branches 87.94%, functions 89.11%, lines 95.76%. Production JS/CSS asset names and sizes match the approved build. App/shared source, stories, styles, configuration and browser harness hashes are unchanged. Actual CI YAML was reviewed; remote CI was not triggered.

Evidence: `verification/security-remediation/` contains the reviewed lockfile diff, compatibility metadata, dependency tree, fresh audit JSON, quality command outputs, browser results and session record. Full audit exit 1 is expected because two moderate findings remain; production audit exits 0. Existing Storybook MDX/chunk warnings remain. No exploit tests, Windows execution, native screen reader, Safari/Firefox, physical-device/native-zoom checks or remote deployment were added by this task. Human design approval is retained; the security result now awaits human review before any commit.
