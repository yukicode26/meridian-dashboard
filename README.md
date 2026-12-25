# Meridian dashboard

A fictional Northline Studio invoice workspace built with React, TypeScript, Tailwind CSS v4 and the inherited design system. Approved Direction A — blue/white Meridian, with a matching dark theme.

## Local preview

```sh
npm run dev -- --host 127.0.0.1 --port 5174 --strictPort
```

Open http://127.0.0.1:5174 . Use Node 24 and the lockfile (`npm ci` for a fresh clone). Local data is fictional, stored only in this browser. No account, billing API or credentials are needed. Client-side routes use the SPA fallback configured in `wrangler.jsonc`; see [Cloudflare deployment](#cloudflare-deployment).

## Try the core flow

- Search clients/invoice IDs, combine status filters, sort columns and change pages. Conditions live in the URL.
- Create a draft, edit it, confirm issue and watch the overview update. Only drafts can be deleted; confirm first, then undo if needed.
- Open the exact-data table under the chart. Overview metrics cover June–November 2026 invoice issue cohorts, excluding drafts. Invoice register and client balances cover all issue dates.
- Try `INV-806` for a partial payment. Status uses the fixed demo date, 30 November 2026.
- Switch theme in the navigation or demo settings. Reset demo invoices only after confirmation; theme stays unchanged.

Money is integer cents. Paid/Open/Overdue are derived, not stored. Receipts are grouped by invoice issue month, so the chart is not cash flow or recognised revenue. Payments are fixed fictional records. There are no real transactions or messages.

## Verification

```sh
npm run lint
npm exec --no -- tsc -b
npm test
npm run test:coverage
npm run build
npm run build-storybook
npm run lint
```

Both `npm test` and coverage run the Node logic project and existing Chromium Storybook project. Chromium must be available (`npm exec --no -- playwright install chromium`; Linux may need `--with-deps`). CI runs coverage for both projects, types, lint and both builds, then lint again.

With the preview running, `node scripts/verify-meridian.mjs` checks the five viewport widths in both themes, page overflow, axe accessibility, chart alternatives, keyboard focus, persistence and invoice flows. It writes screenshots/results to `docs/verification/`; it uses an isolated browser context and does not alter your browser data.

## Cloudflare deployment

Prepared for Cloudflare Workers static assets, but not deployed. There is no Worker script, binding, secret or runtime variable.

| Workers Builds setting | Value |
| --- | --- |
| Worker name | `meridian-dashboard` |
| Production branch | `main` |
| Root directory | `/` (repository root) |
| Build command | `npm run build` |
| Deploy command | `npx wrangler@4.177.0 deploy` |
| Preview builds | Off |
| Variables and secrets | None |
| Node | 24, from `.nvmrc` |

`wrangler.jsonc` publishes `dist` only and serves `index.html` for client-side routes, so unknown URLs return HTTP 200 with the in-app not-found page. Storybook and `docs/` are not deployed.

`public/_headers` sets the security headers. Its CSP includes one style hash for the fixed `touch-action` rule that React Aria injects. If a `react-aria-components` update changes that rule, the browser console reports a blocked style and the hash needs updating. The CSP also blocks third-party scripts such as Cloudflare Web Analytics. The local Vite servers do not apply `_headers`.

## Architecture and documentation

- `src/website/model.ts`, `seed.ts`, `storage.ts`: pure business/data modules.
- `WorkspaceProvider.tsx`: state, storage and theme integration.
- `Overview.tsx`, `InvoiceRegister.tsx`, `InvoicePages.tsx`, `DashboardApp.tsx`: presentation and routes.
- `src/components/index.ts`: unchanged public shared component APIs.
- [Approved plan](docs/IMPLEMENTATION_PLAN.md), [progress](docs/PROGRESS.md), [roadmap](docs/ROADMAP.md), [component guide](docs/component-guide.md).
- [Preserved research and visual concepts](docs/review/business-dashboard-review/index.html). These prototypes are historical references, not the application or current verification results.
- [Original template README](docs/review/template-readme.md) retains token, starter and Storybook documentation; its relative links refer to the original repository root.

## Storybook MCP

Run `npm run storybook` for this checkout. The read-only Docs endpoint is http://127.0.0.1:6006/mcp . Discover existing components and read relevant Docs before composing them; use public imports. See the original template README and `AGENTS.md` for the workflow. The connected MCP currently exposes documentation only; preview and test tools are not available. Browser reviews and local Vitest scripts provide implementation verification.

## Design tokens

`src/index.css` defines semantic roles. `src/website/meridian.css` maps those roles to Meridian light/dark values under the project theme, including portalled dialogs. Shared component APIs and base token definitions remain unchanged. Use Tailwind for normal layout; scoped CSS handles the Meridian shell, charts and tables.

## Boundaries

This is a browser-only portfolio demo, with a 10,000-record validation limit and a single-tab editing model. Storage failures show a warning and preserve visit-local work; corrupt/unsupported snapshots are not overwritten until explicit reset. Undo is available for the latest draft deletion during the current visit. No shared component candidates have been promoted. Final human visual and functional approval was received on 2 December 2026. Deployment awaits separate approval. See [development dependency review](docs/DEPENDENCY_REVIEW.md) for the two remaining moderate development-package findings and the resolved cross-spawn issue.
