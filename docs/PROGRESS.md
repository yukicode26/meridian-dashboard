# Project progress

## Current status

**Phase 2 — Design System and Phase 3 — AI Development Workflow are complete. Phase 4 is in progress: Phase 4.1 is complete by user confirmation; Phase 4.2 is implemented, awaiting practical workflow validation.** This starter has 16 shared components, 68 Storybook stories, and 21 documentation pages. LandingPage demonstrates Container and Section with existing cards, an Accordion FAQ, and the local ContactForm demo. See the [roadmap](ROADMAP.md) for the full sequence.

**Stack** — React, TypeScript, Vite, Tailwind CSS v4, and Storybook. ESLint checks source, and Vitest runs Storybook tests in Chromium through Playwright with V8 coverage.

**Phase 3.5 — Workflow Validation is complete as of 2026-11-28.** FORM & FIELD and AFTER SIGNAL passed their website trials. Independent automatic skill selection was verified in AFTER SIGNAL, and the user approved both designs. The [completion record](#completed-workflow-validation--2026-11-28) separates reported technical results, human acceptance and remaining limitations. Earlier pending statements below describe historical checkpoints.

## Shared components

The [public entry point](../src/components/index.ts) exports 16 components.

- Actions and display — Button, Card, Badge, Alert
- Form controls — Input, FormField, Checkbox, Textarea, Select, RadioGroup, Switch
- Interactive components — Dialog, Tabs, Accordion
- Layout — Container, Section

Use the [component guide](component-guide.md) and Storybook Docs for selection rules and supported props.

## Architecture decisions

- Compose shared primitives in feature code or `src/examples/`. Keep page layout and form submission logic outside shared components.
- Keep native form behaviour. FormField wraps Input. Textarea and Select use explicit labels and descriptions, RadioGroup uses native radios, and Switch uses a checkbox with switch semantics.
- Resolve colours through [semantic tokens](../README.md#design-tokens). Light and dark themes are scoped with `data-theme`. Storybook can preview either theme.
- Keep stories, component documentation, and interaction checks next to their component. The [README](../README.md#testing) lists the verification commands.
- Use `react-aria-components@1.22.1` for modal focus, tab selection, and stable disclosures. Its React and React DOM peer ranges include the installed 19.3.1 versions. Style its unstyled primitives with existing Tailwind v4 utilities. Dialog applies the trigger's theme scope to its portal. See the [component guide](component-guide.md#interactive-primitives).
- Compose Section for vertical spacing and themed backgrounds with an explicit Container for width and side gutters. Keep the page grid and links in the example.

## Latest verified tests

The user supplied these Phase 2.6 results for the design system baseline. FORM & FIELD and AFTER SIGNAL trial results are recorded separately below; they do not replace this starter's baseline.

| Check | Result |
| --- | ---: |
| Passing test files | 26 |
| Passing tests | 68 |
| Duration | 9.23 seconds |
| Statement coverage | 96.99% |
| Branch coverage | 92.24% |
| Function coverage | 97.61% |
| Line coverage | 98.30% |

## Phase 2.5C checks

- The user confirmed 25 passing files and 67 passing tests in 8.87 seconds, with 90.97% statement, 87.93% branch, 88.09% function, and 93.22% line coverage.
- ESLint passed before and after the successful production and Storybook builds during implementation. Lint passed again at final review. A fresh production build was blocked by sandbox write permissions for the Vite cache.
- The static Storybook build contains 67 stories and 21 documentation pages. The user confirmed that LandingPage displayed correctly without horizontal overflow at 320, 375, 768, 1,024, and 1,440px in both light and dark themes.

## Vite config verification

The Vite config now uses `import.meta.dirname` to locate `.storybook`. On Node.js 24.22.1, lint, the production build, and the Storybook build passed. The production build also passed with Vite's native config loader.

## Phase 2.5B verification

The user confirmed 22 passing files and 55 passing tests in 8.21 seconds, with 89.83% statement, 87.15% branch, 86.84% function, and 92.30% line coverage. The user also confirmed visual and interaction checks for Dialog, Tabs, and Accordion, including Dialog focus restoration.

## Phase 2.6 verification

- A clean `npm ci` passed in an isolated macOS directory. Node.js 24.22.1 passed lint before and after the builds, the TypeScript project check, the production build, and the Storybook build. The CI YAML was checked locally. The user confirmed that the GitHub Actions CI workflow passed.
- The user confirmed that local browser verification passed. The earlier sandbox attempt was blocked when macOS denied `bootstrap_check_in org.chromium.Chromium.MachPortRendezvousServer.<pid>` with `Permission denied (1100)`.
- `npm audit` reported four moderate entries, all on the development path `@storybook/react-vite → @joshwooding/vite-plugin-react-docgen-typescript → glob → minimatch`. The production-only audit reported zero. npm reported no automatic fix. Update Storybook when its docgen dependency supports patched versions, then repeat both audits and rebuild Storybook. See the [glob advisory](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) and [minimatch advisory](https://github.com/advisories/GHSA-g3hv-75wg-m249).

## Phase 3.1 and 3.2

- Phase 3.1 is complete. The audit verified the Storybook 10.6.8 MCP server and four read-only calls over local HTTP. It also identified incorrect package-name imports in generated examples.
- Phase 3.2 adds project-local Codex configuration for `docs-list`, `docs-show`, and `docs-show-story`. The Storybook startup script binds to loopback, and the manifest uses repository paths for component and example imports.
- Lint, the manifest preset type check, and the Storybook build passed. The build contains 26 manifest entries with no imports from the unpublished package name. Four documentation calls passed over direct HTTP against a fresh local Storybook process. Codex 0.170.0 accepted the server URL and tool allowlist as explicit configuration values.
- An earlier sandboxed app-server check could not open its SQLite state and reported the checkout as untrusted when started with temporary SQLite state.
- The user confirmed that native Storybook MCP connected after restarting Codex while Storybook was running. All three documentation tools were available, and native component discovery and documentation checks passed. The cause of the initial connection failure is unconfirmed.

### Storybook MCP startup and troubleshooting

1. Start Storybook with `npm run storybook` and leave it running.
2. Start a fresh Codex session from the repository root.
3. Run `/mcp` and check that `storybook` is connected and lists `docs-list`, `docs-show`, and `docs-show-story`.

If Storybook is running and its tools are missing, restart Codex and check `/mcp` again. See the [connection steps](../README.md#storybook-mcp).

## Phase 3.3 verification

The [website-builder skill](../.agents/skills/website-builder/SKILL.md) covers requirements, component discovery with an offline fallback, design, implementation, review, and verification. See the [README prompts](../README.md#website-builder-skill) for plan-only checks. The skill location, YAML front matter, and documentation links were checked locally against the Codex 0.172.0 setup and official guidance. An earlier fresh Codex app-server process exited with `Operation not permitted (os error 1)`; discovery and invocation were pending at that point. This earlier limitation is retained as a historical record.

### Completed verification — 2026-11-27

Phase 3.3 is complete based on the following user-confirmed results. These are recorded results, not fresh test runs during this documentation update.

| Check | Result |
| --- | --- |
| Repository-scoped website-builder skill created | Complete |
| YAML front matter and skill location validated | Passed |
| Skill discovery in a fresh Codex session | Passed |
| Explicit skill invocation | Passed |
| Automatic skill selection | Passed — tested in an existing session |
| Native Storybook MCP integration | Passed |
| Local documentation and source fallback | Passed — MCP unavailability simulated by instruction |
| Out-of-scope task correctly avoided the skill | Passed |

### Verification limitations

- The tests were planning-only; they did not create or modify application files.
- Automatic selection was tested in an existing session, so automatic selection in a fresh session remains unverified.
- MCP unavailability was simulated by instruction; recovery from an actual MCP outage remains unverified.
- Actual website implementation and visual quality remain unverified.
- End-to-end workflow validation is planned for Phase 3.5.
- No application tests, builds, or CI checks were rerun for this documentation-only update. Earlier verification records remain unchanged.

## Phase 3.4 Project Starter

### Preparation and audit — 2026-11-27

- Added [project-starter.md](project-starter.md) with template creation, GitHub Desktop cloning, setup, local MCP/skill discovery, branding, content boundaries, verification, troubleshooting, and independent project history instructions. Added a concise README Quick Start and `.nvmrc` for Node 24.
- Removed the fixed package name from `.storybook/manifest-imports.ts`: the adapter reads the current package name relative to its own file. Temporary-fixture assertion checks passed for both the original name and a renamed scoped package, covering shared components, Dialog imports, examples, tokens, unrelated imports and absent data. No shared component API or UI changed.
- Audited AGENTS, README, roadmap, progress, component guide, package/lock files, ignore rules, project Codex settings, the website-builder skill, all GitHub Actions workflows (one CI file), application entry, Storybook, TypeScript and Vite configuration.
- Tracked-file scans found no machine-specific home paths, absolute local imports, local dependency references or common credential patterns. Lockfile HTTP dependency URLs use the public npm registry. This was a source/pattern audit, not a full Git-history secret scan. Example email addresses are demo data; no secret values were printed.
- Existing package/title/showcase names are intentional customisation points. The manifest's fixed-name coupling was the portability defect corrected. Unused starter CSS and assets are documented and retained; the showcase and all examples remain independent references for future website content.
- Documented `src/website/` as the future feature boundary, created only when content exists. New websites should switch `src/main.tsx` to their own page while preserving the showcase and its regression story. Documented that current coverage excludes future website files and must be expanded when those are implemented.
- MCP remains loopback-only with an exact port; alternate-port instructions update the clone's script and project-local URL together. CI uses Node 24, public dependencies, read-only permissions and `main` branch filters; new projects must review the branch filters. No dependencies, user-level settings, repository settings, commits, pushes or deployments were added or changed.
- No root LICENSE file exists; the guide records the need to review redistribution and asset rights without choosing a licence on the owner's behalf.

### Fresh local verification — 2026-11-27

Environment: Node.js 24.22.1, npm 11.19.1. These results are fresh runs in this checkout, distinct from the earlier user-reported baseline.

| Check | Result |
| --- | --- |
| `npm run lint` before and after builds | Passed |
| `npm exec --no -- tsc -b` | Passed |
| Manifest preset standalone TypeScript check | Passed with `--ignoreConfig`; the initial direct-file command required this TypeScript 6 flag |
| `npm test` | Passed: 26 files, 68 tests, 8.88 seconds |
| `npm run test:coverage` | Passed: 26 files, 68 tests, 9.65 seconds |
| Statement / branch / function / line coverage | 96.99% / 92.24% / 97.61% / 98.30% — unchanged from Phase 2.6 |
| `npm run build` | Passed |
| `npm run build-storybook` | Passed; existing large-chunk and empty MDX-glob warnings remain |
| Built Storybook index and manifests | Passed: 16 shared component Docs, 68 stories, 21 Docs pages, 26 manifest entries; no unpublished-package imports |
| Native Storybook MCP discovery | Passed in this session; existing shared components and token/example entries were exposed |
| `git diff --check` | Passed |

The first sandboxed test and coverage attempts were blocked by `listen EPERM` on the test server's loopback port. Tests did not execute in those attempts; their empty/zero coverage output is not a valid coverage result. After approved execution outside the sandbox, both commands passed with the results above. Tests were not weakened.

### User-reported template verification

The user created a separate repository, `website-starter-demo`, using the GitHub template. **Local starter portability is verified.**

| Check | Result |
| --- | --- |
| GitHub template creation and clone | Passed |
| `npm ci` and browser setup | Passed |
| Storybook startup | Passed |
| `website-builder` discovery and invocation | Passed |
| Native Storybook MCP | `docs-list`, `docs-show`, and `docs-show-story` all worked |
| ESLint and TypeScript | Passed |
| Browser tests and line coverage | 68 tests passed across 26 files; 98.30% line coverage |
| Production and Storybook builds | Passed |
| Design system and Storybook inventory | 16 shared components, 68 stories, 21 documentation pages |
| Development server | Verified on port 5174 |
| Git working tree and baseline comparison | Clean working tree; the user reported no differences from the original baseline |
| GitHub Actions | Passed in `website-starter-demo`, as confirmed by the user |

### Verification limitations

- Sandbox port restrictions required approved execution. Existing Storybook large-chunk and empty MDX-glob warnings remain.
- Visual and end-to-end website quality remain unverified. Those checks belong to Phase 3.5.

## Phase 3.5 Workflow Validation

### FORM & FIELD trial in website-starter-demo

These results were supplied by the user for the separate website checkout.

| Check | Reported result |
| --- | --- |
| Additional implementation instructions | None |
| Permission requests | Six |
| Shared components | Four reused; names and newly created components were not recorded |
| Dependencies and shared component APIs | No new dependencies or shared API changes |
| Browser tests and line coverage | 69 tests passed across 27 files; 98.40% line coverage |
| Native Storybook MCP | Used |
| Responsive and automated accessibility checks | Passed |
| Start, finish, and total development time | Not recorded |
| Failed checks and retries | Not recorded |

At this checkpoint, independent automatic skill selection remained unverified and human design approval was pending. Both requirements were subsequently satisfied as recorded in the completion record below.

### Starter refinements

The [starter guide](project-starter.md#customise-the-website) now includes scoped brand colours and a repeatable [browser review](project-starter.md#browser-review). The website-builder skill prefers focused tests before full verification, reuses relevant MCP results, and records approvals, retries, and verification limits. Future TypeScript under `src/website/` is included in V8 coverage.

The starter checks ran from 22:45:08 to 22:45:23 AEDT on 2026-11-27. Lint passed before and after the builds, TypeScript passed, and both builds passed. The coverage configuration check confirmed that website source is eligible and stories remain excluded. The brand contrast calculation passed for the sample button, hover, background, and surface pairs in both themes after correcting the check's token parser to handle digits.

One permission request covered starter edits and local test networking. Both Vitest commands discovered 26 files, but Chromium stopped at startup with `bootstrap_check_in org.chromium.Chromium.MachPortRendezvousServer.<pid>: Permission denied (1100)`. No tests ran or produced fresh coverage. The verified design system baseline above remains the comparison point. This refinement adapted the existing Container and Section guidance without introducing components.

### Browser verification retry

On 2026-11-27, the initial attempts at `npm test` and `npm run test:coverage` ran from 22:48:24 to 22:48:28 AEDT. Both stopped at `listen EPERM: operation not permitted ::1:23315`. A one-time network permission grant allowed a retry from 22:48:42 to 22:48:46 AEDT. Both commands then discovered 26 files, but macOS denied Chromium startup with `bootstrap_check_in org.chromium.Chromium.MachPortRendezvousServer.<pid>: Permission denied (1100)`. The request to run only these two commands outside the sandbox was rejected by the session's approval policy (`sandbox_approval: false`).

Zero tests ran on the retry. Its zero-filled coverage output is unusable as a coverage measurement. The 26 discovered files match the original baseline's file count. At that point, the original 68 passing tests and coverage (96.99% statements, 92.24% branches, 97.61% functions, 98.30% lines) were the latest verified starter baseline.

The configuration diff only adds `src/website/` to the include glob. The V8 provider and story exclusions are unchanged. A file-matching check covered all 45 tracked TypeScript paths in the original scope and confirmed expected inclusion or exclusion. It also verified that future website TypeScript is included and website stories are excluded.

### User-confirmed workflow refinement verification

The user successfully ran the browser tests and coverage from a normal VS Code terminal. The file count, test count, and all four coverage metrics match the original starter baseline.

| Check | Result |
| --- | ---: |
| Test files passed | 26 |
| Tests passed | 68 |
| Test duration | 8.59 seconds |
| Statement coverage | 96.99% |
| Branch coverage | 92.24% |
| Function coverage | 97.61% |
| Line coverage | 98.30% |

**Workflow refinement checks passed.** At this checkpoint, Phase 3.5 remained pending independent automatic skill selection and human design approval. See the subsequent completion record below for the current status.

### Completed workflow validation — 2026-11-28

**Phase 3.5 and Phase 3 are complete.** The user supplied the following successful trial results and acceptance confirmations. These record verification performed in the website trials; no tests were rerun and no trial checkout was independently inspected during this documentation update. Earlier verification records and blocked attempts remain historical evidence.

#### Verified trial results — supplied by the user

| Measure | FORM & FIELD | AFTER SIGNAL |
| --- | --- | --- |
| Website | Architecture and interior design | Electronic music festival |
| Sections | 6 | 8 |
| Shared components reused | 4 | 5 |
| Passing tests | 69 | 69 |
| Line coverage | 98.40% | 98.44% |
| Additional dependencies | None | None |
| Permission requests | 6 | 7 |

AFTER SIGNAL also verified independent automatic selection of `website-builder`, loading of its `SKILL.md`, native Storybook MCP usage, and focused testing before full testing. These results close the earlier automatic-selection gap; they do not retroactively change the planning-only conditions of the Phase 3.3 checks. FORM & FIELD's earlier detailed trial record remains above.

#### User-reported human acceptance

- The user approved both website designs.
- Mobile layouts were manually confirmed for both trials.
- AFTER SIGNAL stage filtering was confirmed.
- FAQ interaction and demo ticket interaction were confirmed.

These are human acceptance confirmations supplied by the user, separate from automated test and coverage results.

#### Remaining limitations

- Total development duration was not recorded; test execution durations elsewhere in this log are not total development time.
- No controlled comparison was performed against traditional development or unstructured AI coding. These trials do not establish measured time or productivity savings.
- Full cross-browser and screen reader verification remains incomplete.
- Forms and ticket transactions are demo-only; real message delivery and ticket purchasing were not validated.

This documentation-only finalisation changes no application source and reruns no tests, builds or CI. Phase 4 — Real Website Development is the next task.

## Known issues and limits

- Storybook defaults to reporting accessibility violations without failing. Selected stories opt in to failing on violations, so a green suite alone is not a full accessibility audit.
- Dialog's default backdrop dismissal behaviour, the form's built-in demo login, and the showcase checkbox now have targeted checks. Existing Tabs stories cover automatic and manual selection, focus, and skipping disabled tabs. Its remaining key-type guard has no public numeric ID input.
- Source review found labelled controls, visible focus styles, and no active component animations. Select restores the native arrow in forced colours. Windows forced-colours focus and selection and cross-browser assistive technology behaviour still need runtime verification. The showcase also includes demo-only buttons without actions.
- Storybook still reports large generated chunks. The unused starter stylesheet and assets are retained as source files.

## Phase 4.2 Design System & Skill Refinement

### Implementation — 2026-11-30

Approved scope: six instruction/documentation files only. Added distinct concepts when direction is undecided, audience/objective rationale, proportionate visual evidence, human direction approval before full implementation, asset distinctions and correction tracking. Detailed examples live in the existing starter guide. No new tools, dependencies, shared APIs or test configuration. Skill name, description, location, MCP usage and local fallback remain unchanged.

### Evidence and provenance

Original and adjacent project records were inspected during review. FORM & FIELD records warm architectural composition, four reused components, 69 tests and 98.40% line coverage. AFTER SIGNAL records experimental typography/composition, five reused components, 69 tests and 98.44% line coverage. Later human approval is user-reported in this log; older project-local pending statements are historical.

VOID & FORM's progress, workflow lessons and asset ledger document one human correction round from similar soft architectural minimalism to sculptural photography, bold type, geometric composition and stronger contrast, followed by approval. Historical final local results: 78 tests, 98.06% line coverage, seven reused components. Recorded development windows total 32m 51s, plus 7m 11s final audit, excluding unrecorded planning and between-turn human review. These are saved records, not fresh reruns or productivity evidence. Local commit `8cda18f` was inspected. Phase 4.1 completion, push and GitHub CI success were confirmed by the user; remote push/CI were not independently verified. Project-local pre-commit wording predates that report.

### Refinement verification

Fresh local verification on 2026-11-30, Node 24.22.1:

| Check | Result |
| --- | --- |
| Lint before and after builds; TypeScript `tsc -b` | Passed |
| `npm test` | 26 files, 68 tests passed; 9.10s |
| `npm run test:coverage` | 26 files, 68 tests passed; 9.92s |
| Statements / branches / functions / lines | 96.99% / 92.24% / 97.61% / 98.30% — unchanged from starter baseline |
| Production and Storybook builds | Passed; existing empty MDX-glob and large-chunk warnings remain |
| Built Storybook index | 68 stories, 21 Docs pages retained |
| Skill discovery compatibility | Existing session catalog lists website-builder; name/description front matter is byte-for-byte unchanged, repository location and all local link targets checked |
| Skill length (`wc`, not model tokens) | Before: 31 lines, 511 words, 3821 bytes; after: 35 lines, 584 words, 4494 bytes |
| Diff scope and whitespace | Six authorised files only; `git diff --check` passed after removing a trailing blank line |

The first edit was blocked by protected `.agents` writes; approved execution applied the six-file update. Initial sandboxed tests stopped at loopback `listen EPERM` with zero tests executed; the approved outside-sandbox retry passed. Coverage also ran with approved outside-sandbox execution. No checks were weakened.

The bundled `quick_validate.py` could not run because Python lacks PyYAML; an attempted existing Node YAML parser was also unavailable. No packages were installed. Instead, direct checks verified unchanged front matter, discovery folder/name, reference targets and built inventory. This is a static compatibility check, not a fresh-session discovery or behaviour test. Those remain unverified until the independent project. The actual CI workflow was inspected and remains unchanged; no new GitHub Actions run was triggered.

Final review kept detailed examples in the guide, removed obsolete current starter-pending status, and preserved historical results with their provenance. Creative freedom and all shared source, APIs, accessibility behaviour, dependencies and test configuration are unchanged.

### Remaining validation

**Implemented, awaiting practical workflow validation.** The next independent website project must demonstrate skill discovery/loading, distinct concepts when direction is undecided, useful visual evidence, human approval before full implementation, asset provenance, technical and human acceptance, and separate correction records. Also check that small tasks or established directions avoid unnecessary concepts. Preserve accessibility, shared APIs and quality checks. No full cross-browser/screen-reader or live transaction verification is established here.

## Next task

Validate **Phase 4.2** in the next independent website project using the refined creative review and execution record. Keep practical validation pending until evidence is recorded; Phase 3 remains complete.
