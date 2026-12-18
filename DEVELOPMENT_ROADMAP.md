# Development Roadmap

## Delivery Strategy

Deliver a secure, useful core before adding AI and automation breadth. Build as a tenant-aware modular monolith with separate frontend, API, worker, and managed infrastructure. Each milestone ends with a reviewable demo, tests, and an explicit acceptance gate. Do not begin application implementation until the architecture documents and scope decisions are approved.

## Milestone 0: Product and Architecture Approval

**Scope**
- Review `PROJECT_ARCHITECTURE.md`, `DATABASE_DESIGN.md`, and `API_DOCUMENTATION.md`.
- Resolve or record assumptions for tenancy, hosting, identity, invoice/tax rules, attendance policy, payment scope, WhatsApp consent, AI data policy, and retention.
- Agree initial user personas, primary workflows, supported browsers/devices, and non-functional targets.

**Deliverables**
- Approved MVP scope and acceptance criteria.
- Initial threat model and data classification.
- Decisions log and deployment/environment plan.

**Exit gate**
- Schema-affecting and security-critical unknowns are resolved or explicitly deferred from MVP.

## Milestone 1: Repository and Engineering Foundations

**Scope**
- Establish `frontend/` (React, Vite, TypeScript, Tailwind, shadcn/ui) and `backend/` (Django, DRF) as separate applications.
- Add lint/format/type-check/test commands, environment templates without secrets, CI, local PostgreSQL/Redis setup, and API schema generation.
- Create custom user model before the first database migration; establish organization and membership boundaries.

**Deliverables**
- Reproducible local development and CI pipeline.
- Health checks, structured logging, configuration validation, and migration workflow.

**Exit gate**
- Fresh checkout can run the web app, API, PostgreSQL, Redis, worker, and tests using documented steps.

## Milestone 2: Identity, Tenant Isolation, and Access Control

**Scope**
- Login/logout/refresh, password recovery, profile, organization creation/switching, invitations, membership lifecycle, role/capability permissions.
- Add audit events for sensitive security and membership changes.
- Establish frontend protected routes and organization context.

**Deliverables**
- Role-based, organization-scoped access across API and UI.
- Security tests for cross-tenant reads/writes, inactive memberships, and privilege boundaries.

**Exit gate**
- No endpoint returns or mutates another tenant's object; token rotation/revocation and account recovery tests pass.

## Milestone 3: Business Directory and Work Management

**Scope**
- Customers, employees, tasks, assignment, comments/activity, search/filter, pagination, archive/deactivation.
- Shared navigation, forms, tables, loading/empty/error states, and organization-scoped audit history.

**Deliverables**
- Usable core records and task workflows on desktop and mobile layouts.

**Exit gate**
- Create/read/update flows, validation, permissions, and key list-query performance tests pass.

## Milestone 4: Attendance

**Scope**
- Schedule configuration, clock-in/out, attendance review, correction requests, approval/rejection, timezone behavior.
- Confirm jurisdictional and employee privacy requirements before enabling optional location capture.

**Deliverables**
- Employee self-service attendance flow and manager/HR approval flow.

**Exit gate**
- Duplicate/open-shift rules, boundary/timezone behavior, audit history, and role access are verified.

## Milestone 5: Invoices, Payments, and PDF Reports

**Scope**
- Invoice draft/issue/void lifecycle, line calculations, numbering, currency/tax snapshots, payment recording/allocation, reconciliation views, ReportLab PDF generation.
- Add idempotency and atomicity for financial writes; establish finance audit trail.

**Deliverables**
- Customer invoice workflow, payment tracking, and authorized PDF downloads.

**Exit gate**
- Decimal arithmetic, allocation balances, duplicate requests, invoice immutability, PDF rendering, and financial permissions pass tests. Tax/invoice policy is approved.

## Milestone 6: Notifications and External Delivery

**Scope**
- In-app notifications/preferences, Celery/Redis delivery pipeline, SMTP integration, WhatsApp Cloud API adapter, provider status callbacks, consent/opt-out, retry and deduplication.

**Deliverables**
- Delivery status UI and operational visibility for queued, sent, delivered, and failed messages.

**Exit gate**
- Provider failures do not block business requests; retries do not duplicate messages; credentials and PII are absent from logs.

## Milestone 7: Analytics and Report Exports

**Scope**
- Define metric semantics, tenant-scoped aggregate endpoints, Recharts dashboards, asynchronous CSV/PDF report jobs, private object storage and expiring download access.

**Deliverables**
- Role-appropriate dashboards and auditable export workflow.

**Exit gate**
- Metrics reconcile against source records, permissions are enforced, exports are bounded, and large jobs do not block API workers.

## Milestone 8: Automation Engine

**Scope**
- Versioned rule schema, event triggers, safe condition/action allow-list, scheduled triggers, dry-run/testing, Celery execution, idempotency, run history, retry controls.
- Start with low-risk actions such as task creation and notifications; gate financial or externally visible actions behind explicit configuration and safeguards.

**Deliverables**
- Admin-configurable, observable automation rules with pause/disable controls.

**Exit gate**
- Duplicate events are safe, invalid rules cannot execute, retries are bounded, and tenant boundaries are tested end to end.

## Milestone 9: AI Assistant

**Scope**
- Conversation UI, authorized retrieval, OpenAI provider adapter, prompt/data minimization, token and cost budgets, rate limiting, safety handling, feedback and audit metadata.
- Add narrowly scoped read tools first; require explicit confirmation and normal authorization for write actions.

**Deliverables**
- Assistant that answers questions using only authorized tenant data and clearly reports uncertainty/action status.

**Exit gate**
- Cross-tenant prompt/data leakage tests, prompt injection/tool authorization tests, budget limits, retention behavior, and human confirmation workflow pass. AI is not a source of financial truth.

## Milestone 10: Production Readiness and Launch

**Scope**
- Security review/penetration test, dependency and secret scanning, load tests, backup/restore drills, data export/deletion rehearsal, accessibility review, error monitoring, alerting, runbooks, incident response, and staged rollout.

**Deliverables**
- Production deployment, operator runbooks, support process, and release checklist.

**Exit gate**
- Agreed availability/recovery targets demonstrated; critical/high security findings closed or accepted with documented mitigation; rollback and restore procedures verified.

## Cross-Cutting Quality Gates

- Every endpoint has authentication, authorization, tenant scope, validation, and audit behavior reviewed.
- Unit tests cover domain invariants; API tests cover role and tenant boundaries; integration tests cover PostgreSQL, Celery, and provider adapters; frontend tests cover primary workflows and failure states.
- Use test data that does not contain real customer or employee information.
- Maintain API schema compatibility and backward-compatible migration practices.
- Monitor query count/latency, queue age, task failures, external-provider errors, and AI usage/cost.
- Complete accessibility and responsive checks for every user-facing milestone.

## Suggested MVP Boundary

A practical first release is Milestones 0–5: identity and tenant isolation, customers/employees/tasks, attendance if policy is confirmed, and invoice/payment recording with PDF output. Add notifications and analytics next. Automation and AI should follow once permissions, auditability, data quality, and operational observability are proven.

## Approval Required

This roadmap is a proposal, not authorization to implement. Development begins only after the user approves the architecture and MVP boundary, and the open decisions that materially affect the schema, security model, or external integrations are confirmed.
