# Meridian — approved implementation plan

Direction A — Meridian and the technical plan were approved by the user before implementation. React Router installation was authorised after compatibility verification. Final visual and functional acceptance was a separate gate and was approved by the user on 2 December 2026. No commits, pushes or deployments are authorised.

## Product and visual contract

A fictional Northline Studio invoice workspace with Overview, invoice list/detail/create/edit, read-only clients and demo settings. Preserve Meridian's blue, white and slate palette, sidebar, four KPI panels, monthly comparison, collections panel, follow-up queue and invoice register. System fonts and restrained borders/radii. Light and dark modes share semantic roles. No new concepts or repeated research.

## Architecture

Keep React, TypeScript, Vite, Tailwind v4, React Aria and Storybook. Website code lives under `src/website/`. Pure model, validation, reducer, selectors and storage modules are separate from presentation. React context supplies domain state; form drafts stay local. React Router handles routes and query parameters. No server, auth, payments, external APIs, bulk operations or client CRUD.

Reuse public Button, FormField/Input, Select, Card, Badge, Alert, Dialog, Switch and Container APIs without modification. Feature-local candidates: shell, table/filter/pagination, invoice form, status mapping, chart/legend/exact-data table and feedback. Do not promote these to the shared system yet. Native table and SVG avoid table/chart dependencies. Existing Dialog is for short confirmation tasks; editing uses a route.

## Domain contract

AUD integer cents; parse money from decimal strings without float multiplication. Validate known clients, unique stable IDs, real ISO calendar dates (1900–2100), due date >= issue date, positive safe cents <= A$10 million, received cents from zero to amount, and zero receipts on drafts. Reject malformed stored records. Only draft/issued are stored. Paid/Open/Overdue are derived at the fixed demo clock, 2026-11-30; due today is open. Part-paid overdue uses only the remaining balance.

Create drafts, read details, edit valid records, explicitly issue drafts, delete drafts with confirmation and visit-local undo. Issued records cannot return to draft or be deleted; fixed fictional receipts are preserved. Confirm destructive reset and form cancel. Keep invalid values and focus the first invalid field.

## Register and reporting

Validate URL -> search/filter whole dataset -> stable typed sort -> paginate. Query keys: q/status/sort/order/page/pageSize. Search invoice/client, four lifecycle statuses, ID/client/due date/amount sorting, page sizes 5/10/25. Default due date descending. Reset page for changed conditions, clamp after deletion, preserve URL reload/history. Explain no-matches versus no records.

KPI, monthly SVG, exact data and follow-up queue derive from common selectors. Overview uses June–November 2026 invoice issue cohorts; out-of-period invoices stay in register. Drafts excluded. Initial issued A$85,600; receipts A$60,300; outstanding A$25,300; overdue A$13,400 across three records. This is not cash flow or recognised revenue. Start bar axes at zero; label period, units and scope. Register filters do not change Overview.

## Persistence and themes

Versioned project-specific localStorage; seed only when no stored snapshot exists, preserve valid empty arrays. Validate incoming/outgoing data; memory fallback and visible warnings for unavailable/blocked/quota-limited/corrupt/future data. Never automatically overwrite unreadable data. Explicit reset restores seed only for this app and preserves theme. Theme preference overrides system default; blocked theme storage still permits visit-local switching. Scope portal tokens to this app.

## Verification and acceptance

Retain all existing stories/tests. Add a Node Vitest logic project and have normal tests, coverage and CI run both projects. Cover cents, dates, partial payments, transitions, aggregation, mutation invariants, combined queries, clamping, storage validation/failure and reset. Add Storybook interaction tests with failing accessibility checks for Meridian stories.

Verify actual 320/375/768/1024/1440 widths in both themes; forms/details/clients/settings, overflow, keyboard/focus, dialogs, chart alternative and error/empty states. Keep chart labels readable using local scrolling. Full checks: lint, tsc -b, npm test, coverage, application build, Storybook build, final lint. Review actual CI separately; do not claim remote CI without a run. Record failures/retries, technical versus human corrections, unavailable measurements, fresh versus inherited evidence. Human visual/functional acceptance was subsequently approved on 2 December 2026; commit/push/deployment remain separate approval gates.

## Dependency decision

Installed exact React Router 8.5.3 after npm metadata check: Node >=22.22, React/DOM >=19.2.7, React types >=19.2.0. This checkout uses Node 24.22.1, React/DOM 19.3.1 and compatible types. Official declarative guidance: https://reactrouter.com/start/declarative/installation . No chart, form, table, shadcn or Radix dependency added.

## Preserved evidence

`review/business-dashboard-review/` is a copy of the original pack, including research links, all three prototypes, CSS/JS, fictional fixtures and previous verification/preservation manifests. These are historical review records, not new implementation test results. `review/template-*.md` preserve starter documentation; only this independent checkout is changed. The original directories and other projects remain untouched.
