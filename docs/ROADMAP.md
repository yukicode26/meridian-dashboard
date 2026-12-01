# Development roadmap

This roadmap tracks the order of work. See [PROGRESS.md](PROGRESS.md) for the current handoff and latest verified results.

| Phase | Status | Scope or evidence |
| --- | --- | --- |
| 1 — Development Environment | Complete | React, TypeScript, Vite, Storybook, and project tooling are in place. Initial setup is recorded in `86d96cd`. |
| 2 — Design System | Complete | Design system implementation and production readiness are complete. Local verification and GitHub Actions CI passed. |
| 2.0 Design System Audit | Complete | The initial audit covered components, tokens, accessibility, and test tooling. Its findings informed 2.1–2.4. |
| 2.1 Stabilisation and Accessibility | Complete | Fixed generated-output linting, form labels and error descriptions, and signup logging (`a1ba71f`). |
| 2.2 Automated Testing | Complete | Added shared component and signup interaction checks and coverage reporting (`55fea95`). |
| 2.3 Design Token Refinement | Complete | Refined semantic tokens and contrast, added dark mode, and removed Storybook starter examples (`c0b9e51`). |
| 2.4 Component Documentation | Complete | Added shared component Autodocs and a reuse guide (`0866ed2`). |
| 2.5A Form Components | Complete | Added Textarea, Select, RadioGroup, Switch, and a local ContactForm demo (`1505785`). |
| 2.5B Interactive Components | Complete | The user confirmed [automated and manual verification](PROGRESS.md#phase-25b-verification) for Dialog, Tabs, and Accordion, including Dialog focus restoration. |
| 2.5C Layout Components | Complete | Added Container, Section, and LandingPage. Lint and both builds passed. The user verified 67 passing tests and checked all five viewport widths in both themes. See [verification results](PROGRESS.md#phase-25c-checks). |
| 2.6 Production Readiness | Complete | The user confirmed [local browser verification](PROGRESS.md#latest-verified-tests) with 26 passing files and 68 passing tests and a [successful GitHub Actions CI run](PROGRESS.md#phase-26-verification). |
| 3 — AI Development Workflow | Complete | Workflow validated through FORM & FIELD and AFTER SIGNAL website trials, including component reuse, automated checks, independent skill selection and user acceptance. See [results and limitations](PROGRESS.md#completed-workflow-validation--2026-11-28). |
| 3.1 AI Workflow Audit | Complete | Audited Codex, skills, Storybook MCP, browser tooling, and project reuse. |
| 3.2 Storybook MCP Integration | Complete | Added project-local configuration and corrected manifest imports. The user confirmed native connection, tool availability, component discovery, and documentation checks. See the [startup and troubleshooting steps](PROGRESS.md#storybook-mcp-startup-and-troubleshooting). |
| 3.3 Development Skills | Complete | Repository-scoped website-builder skill and planning-only verification passed. See [results and limitations](PROGRESS.md#phase-33-verification), including existing-session automatic selection and simulated MCP unavailability. |
| 3.4 Project Starter | Complete | Added the [starter guide](project-starter.md), Quick Start, Node version file, and package-name-independent Storybook imports. The user confirmed [local portability and successful GitHub Actions CI](PROGRESS.md#user-reported-template-verification) in `website-starter-demo`. |
| 3.5 Workflow Validation | Complete | Two website trials passed; AFTER SIGNAL verified independent automatic skill selection, SKILL.md loading, native MCP and focused testing before full testing. The user approved both designs and confirmed mobile layouts and interactions. See the [completion record](PROGRESS.md#completed-workflow-validation--2026-11-28). |
| 4 — Real Website Development | In progress | Phase 4.1 delivered; Phase 4.2 implemented and awaiting independent practical validation. |
| 4.1 Website Trial — VOID & FORM | Complete — user confirmed | Revised design approved. Local project records and commit inspected; push and GitHub CI success reported by the user. |
| 4.2 Design System & Skill Refinement | Implemented — practical validation pending | Creative direction, proportionate visual review, asset strategy and correction tracking added; validate in the next independent website project. See [record](PROGRESS.md#phase-42-design-system--skill-refinement). |
| 5 — Development Automation | Planned | Automate repeatable checks and delivery steps. |
| 6 — Visual Customisation and AI Integration | Planned | Extend visual customisation and validate useful AI integrations. |
| 7 — Portfolio and Commercial Readiness | Planned | Prepare portfolio material and review commercial use requirements. |
