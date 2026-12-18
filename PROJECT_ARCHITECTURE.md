# AI-Powered Smart Business Management & Automation System

## 1. Purpose and Scope

This document defines the first-pass architecture for a secure, tenant-aware business operations platform for small and medium-sized businesses. The system brings customer records, employees, attendance, tasks, invoicing, payment tracking, notifications, automation, analytics, AI assistance, and reports into one application.

This is architecture only. It does not create application code, cloud resources, credentials, or external accounts. The implementation should begin only after the architecture, data model, API contract, and roadmap are approved.

## 2. Requirements Analysis and Working Assumptions

### Functional capabilities

- Manage business workspaces, memberships, roles, and authentication.
- Maintain customer and employee records.
- Record attendance and assign/manage work tasks.
- Create invoices, track payment records, and generate downloadable PDFs.
- Deliver in-app and email notifications; support WhatsApp messaging through the official Cloud API.
- Configure event-triggered and scheduled automations.
- Provide organization-scoped dashboards and reports.
- Offer an AI assistant for business questions and supported actions, with explicit authorization and confirmation for consequential writes.

### Initial assumptions to confirm during approval

- The product is multi-tenant: each business is an organization, and a user may belong to more than one organization.
- The first release is a modular monolith, not microservices. Django apps are bounded by business capability and communicate through application services/domain events rather than direct cross-app database writes.
- Payments initially means recording and reconciling payment transactions, not charging cards. A payment gateway is not specified; one can be added behind a provider adapter after selection.
- Invoices use a single organization currency per invoice. Tax jurisdiction and invoice numbering rules are configurable/validated per organization and must be confirmed before production use.
- Attendance may require configurable work schedules and time zones; geolocation, biometric data, and labor-law compliance are out of initial scope until specified.
- The system stores business data, so retention, backups, data residency, and privacy obligations need a deployment-specific decision.

## 3. Architecture Overview

Use a three-part deployment with a React SPA, Django REST API, and asynchronous workers. PostgreSQL is the source of truth; Redis is a broker/cache, not durable business storage.

```mermaid
flowchart LR
  Browser[React + Vite SPA] -->|HTTPS / JWT| API[Django REST Framework API]
  API --> PG[(PostgreSQL)]
  API --> R[Redis]
  R --> Worker[Celery workers]
  Beat[Celery Beat scheduler] --> R
  Worker --> PG
  Worker --> Mail[SMTP provider]
  Worker --> WA[WhatsApp Cloud API]
  Worker --> AI[OpenAI API]
  API --> PDF[ReportLab PDF generation]
  PDF --> Storage[Private object storage]
  Worker --> Storage
```

### Architectural choices

- **Modular monolith:** one Django deployment and database initially, with capability-oriented Django apps. This reduces operational overhead and supports atomic workflows such as invoice creation and payment application.
- **Layered backend:** HTTP serializers/views handle transport and validation; application services coordinate use cases and transactions; models enforce persistence invariants; provider adapters isolate external APIs; Celery tasks handle retryable/slow work.
- **Feature-oriented frontend:** route-level feature areas own their pages, API hooks, schemas, and UI-specific logic. Shared UI primitives and design tokens live in a common layer.
- **Versioned REST API:** all external client routes are under `/api/v1/`; publish an OpenAPI schema and generate or validate a typed TypeScript client from it.
- **Asynchronous side effects:** email, WhatsApp, scheduled rules, report exports, and non-interactive AI work run through Celery. API requests should return promptly and persist delivery/job status.

## 4. System Boundaries and Data Flow

1. The SPA calls the API over HTTPS. Authentication identifies a user; every business request also resolves an active organization membership.
2. DRF permissions check authentication, organization membership, role/capability, and object ownership. Querysets are scoped to the active organization before returning or mutating records.
3. Application services perform use cases and transaction boundaries. State changes that need asynchronous follow-up create durable outbox/domain-event records in the same database transaction.
4. A dispatcher enqueues events to Celery. Tasks are idempotent, retry transient provider failures with backoff, and persist final delivery/job status.
5. Provider adapters communicate with SMTP, WhatsApp Cloud API, and OpenAI. Secrets are kept in a secret manager/environment, never in the browser or source control.
6. Reports and PDFs are generated from authorized, organization-scoped data. Larger exports are asynchronous and stored in private object storage with short-lived download URLs.

## 5. Frontend Architecture

Recommended structure:

```text
frontend/
  src/
    app/                 # router, providers, app shell, route guards
    features/
      auth/               # sign-in, session and organization selection
      customers/
      employees/
      attendance/
      tasks/
      invoices/
      payments/
      notifications/
      automation/
      analytics/
      ai-assistant/
      reports/
    components/
      ui/                 # shadcn/ui primitives and accessible wrappers
      layout/             # navigation, page shell, organization switcher
      data-display/       # shared tables, empty/loading/error states
    lib/                  # API client, auth, date/currency utilities
    hooks/
    styles/
    types/                # generated API types; avoid duplicate contracts
```

- React + Vite with TypeScript is recommended for maintainable API contracts.
- Tailwind CSS and shadcn/ui provide styling and accessible primitives; feature components compose them instead of duplicating controls.
- Use React Router (or an agreed router) with protected routes and an explicit active-organization context.
- Keep server state in a query/cache layer (for example TanStack Query) and form state local to forms. Do not treat browser state as authorization.
- Use Recharts for analytics visualizations, with accessible labels and table alternatives for key values.
- Include loading, empty, validation, permission-denied, offline/error, and retry states. Do not render sensitive data from a stale organization context after switching tenants.

## 6. Backend Architecture and Django Applications

Recommended backend layout:

```text
backend/
  config/                 # settings, urls, ASGI/WSGI, Celery app
  apps/
    accounts/             # users, sessions, memberships, authentication
    organizations/        # tenant profile, settings, invitations (recommended)
    customers/
    employees/
    attendance/
    tasks/
    invoices/
    payments/
    notifications/
    automation/
    analytics/
    ai_assistant/
    reports/
    audit/                # append-only security/business audit trail (recommended)
  shared/
    api/                  # common pagination, exception and response conventions
    permissions/
    events/               # outbox/event contracts
    integrations/         # shared provider interfaces where appropriate
  tests/
```

Each app should keep its own models, serializers, API views/routers, permissions, selectors/read services, application services, tasks, and tests. Avoid a generic repository layer that merely wraps Django ORM. Cross-app writes should go through a named service/use case; cross-app reads should use a narrow selector or reporting query. Keep business invariants close to the owning app.

### Required Django apps

- `accounts`: custom user model, authentication, organization memberships and role assignments. Use a custom user model before the first migration.
- `customers`: customer/company contacts and customer lifecycle data.
- `employees`: employee profiles and employment status.
- `attendance`: schedules, attendance records, corrections and approvals.
- `tasks`: task assignment, status, due dates, comments and activity.
- `invoices`: invoice lifecycle, line items, tax/discount snapshots and PDF request.
- `payments`: payment records, allocations/refunds and reconciliation references.
- `notifications`: in-app notifications, delivery attempts and provider preferences.
- `automation`: user-configured rules, triggers, conditions, actions, execution history.
- `analytics`: organization-scoped aggregates and dashboard query services.
- `ai_assistant`: conversations, messages, tool/action requests and safety/audit metadata.
- `reports`: report definitions, export jobs and private artifact metadata.

### Supporting apps recommended for production

- `organizations`: tenant identity, settings, membership invitations, locale, time zone and feature configuration. It is separate from the required list because tenant scoping is a first-class concern.
- `audit`: immutable/append-only record of sensitive administrative and financial actions.

## 7. Security, Reliability, and Operational Baseline

- **Tenant isolation:** derive organization scope from the authenticated membership/context; never trust a client-supplied organization ID alone. Scope list/detail querysets and validate both sides of every relationship. Add cross-tenant access tests for every resource family.
- **Authentication:** JWT access tokens should be short-lived. Prefer secure, HttpOnly, SameSite cookies for refresh tokens where deployment topology permits; rotate and revoke refresh tokens. If tokens are stored in browser memory, document the XSS and refresh strategy. Enforce MFA for privileged roles when feasible.
- **Authorization:** deny by default; separate role checks from object-level tenant checks. Never expose a role supplied by the browser as authority.
- **Transport/secrets:** TLS everywhere; secret manager for JWT, database, SMTP, WhatsApp and OpenAI credentials; redact credentials and personal data from logs.
- **Input/output:** validate serializer input, use ORM parameterization, constrain upload types/size, escape rendered user content, apply CSRF protections for cookie-authenticated requests, and set CORS to known origins.
- **Financial integrity:** use `Decimal`/PostgreSQL `NUMERIC`, explicit currency, database constraints where possible, atomic invoice/payment operations, immutable audit events, and idempotency keys for retryable financial writes. Do not use floating-point currency.
- **Abuse controls:** rate-limit authentication, AI, messaging, and export endpoints; enforce quotas and message consent/opt-out rules.
- **Reliability:** task retries only for transient failures; idempotent task handlers; dead-letter/failed-task visibility; durable outbox for critical events; backups with restore drills.
- **Observability:** structured logs with correlation/request IDs, error tracking, metrics for API latency, Celery queue age, provider failures and job duration, plus health/readiness endpoints.
- **Privacy:** define data retention/deletion/export policy and audit access to sensitive HR/customer/financial records. Minimize data sent to AI and external messaging providers.

## 8. Scalability and Deployment Evolution

Start with independently deployable frontend, API, worker, scheduler, PostgreSQL, and Redis services. Scale API and Celery workers horizontally as load grows. Add database indexes and query/queue metrics based on observed workload. Keep files in private object storage rather than local container disks. Split a Django app into a service only when independent scaling, ownership, or availability needs justify the operational and consistency cost; keep provider interfaces and event contracts stable to make that transition possible.

## 9. Decisions Required Before Implementation

1. Tenant model: one organization per account or users can join multiple organizations (this architecture assumes multiple memberships).
2. Hosting, object storage, region/data residency, backup retention, and supported environments.
3. Invoice numbering, tax rules, currencies, fiscal configuration, and jurisdiction.
4. Whether payment collection is required and, if so, the gateway/provider and webhook requirements.
5. Attendance policy: schedules, approval workflow, corrections, location tracking, and applicable labor rules.
6. Role customization, MFA/SSO expectations, invitation and account recovery policy.
7. WhatsApp use cases, approved templates, consent/opt-out, and verified business account readiness.
8. AI data policy, model choice, retention settings, budget limits, and which actions require user confirmation.
9. Expected users, tenant count, record volumes, availability target, and recovery objectives.

## 10. Approval Boundary

No application implementation should begin until the architecture and associated database/API documents are reviewed and the open decisions that affect schema or security are resolved or explicitly accepted as release assumptions.
