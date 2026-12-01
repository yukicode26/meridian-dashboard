# Feature-local reuse candidates

These remain under `src/website/`; none has been promoted to the shared component library.

| Candidate | Existing composition | What to prove before promotion |
| --- | --- | --- |
| Search/filter/sort/pagination register | FormField, Select, Button, native table | A second real consumer; configurable columns and labels without losing native semantics |
| Chart panel with legend and exact values | SVG, semantic table, details, tokens | Another data question and different units, accessible scaling and mobile behaviour |
| Confirmation flow | Existing Dialog and Button | Need for repeated orchestration beyond existing composition |
| Invoice status mapping | Existing Badge | Reusable warning/neutral semantics demonstrated elsewhere before new shared variants |
| Dashboard shell and feedback | Container, Switch, Alert, router links | A second application layout; route focus, portal scope and theme ownership requirements |

The shared components and their APIs are unchanged. Page-specific presentation remains local.

## Lessons from the approved Meridian project

- Preserve the distinction between creative direction approval, final human acceptance and technical verification. Meridian's final design and functionality were approved by the user on 2 December 2026; no extra human design correction round was requested.
- Discoverability needs review alongside correctness. Delete is intentionally draft-only and appears on the detail page, but the user could not find it from the register/editor. Future work should consider a visible restriction explanation or clearer route to the relevant action; **no current UI change is authorised or applied**.
- Keep lifecycle rules in the domain layer as well as visibility conditions. An unpaid issued invoice is still issued; payment status alone must not grant deletion.
- Reconcile money, charts and tables from the same integer-cent records. Label reporting periods and distinguish issue-cohort receipts from cash flow. This is a workflow lesson, not a reason to put invoice logic in a generic component.
- Provide exact chart data and readable mobile labels. A named local scroll region and visible hint worked better than shrinking a full chart until its labels were unreadable.
- Check real semantic markup, visible/accessibility name agreement and portalled token scope. Component reuse does not remove page-level accessibility responsibilities.
- Wait for user-visible focus restoration in interaction tests. Immediate assertions produced a false timing failure; waiting for actual focus preserved the intended check.
- Version and validate persisted demo data, retain valid empty snapshots, and separate an unreadable saved snapshot from a write failure. Show memory-only limitations and require explicit destructive reset.
- Treat npm audit severities and project reachability separately. Record exact dependency paths and patched versions; a passing production audit does not make development advisories disappear.
- Keep shared promotion evidence-driven: a second real consumer, accessible composition, Docs/stories and behaviour tests before extending APIs. All current candidates remain local.

These lessons are recorded for a future design-system improvement task. The original my-design-system, its skills, ODD BEAN and other completed projects were not modified.
