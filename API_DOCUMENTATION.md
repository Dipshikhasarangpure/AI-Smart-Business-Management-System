# API Documentation

## 1. API Conventions

- Base path: `/api/v1/`; HTTPS required outside local development.
- JSON request/response bodies unless a route explicitly serves a PDF or file.
- IDs are UUIDs. Timestamps are ISO 8601 UTC; date-only fields use `YYYY-MM-DD`.
- Money uses decimal strings and an explicit ISO 4217 currency, for example `{ "amount": "125.50", "currency": "USD" }`.
- Tenant scope is resolved from the selected organization membership. The active organization can be conveyed by an `X-Organization-ID` header or organization-scoped route, but the server must validate membership and must not trust the ID as authorization.
- List endpoints use `page` and `page_size` with a capped maximum; return `count`, `next`, `previous`, and `results`. Filters are allow-listed and date ranges are bounded.
- Standard errors use a consistent shape, for example `{ "code": "validation_error", "detail": "...", "fields": { "name": ["..."] }, "request_id": "..." }`.
- Use `201` for creation, `200` for reads/updates, `202` for accepted asynchronous jobs, `204` for successful no-content actions, and `404` for inaccessible tenant-scoped objects to avoid confirming their existence.
- Financial writes and external side-effect requests should accept `Idempotency-Key`. Support conditional updates with `If-Match`/version fields where concurrent edits matter.
- Publish the exact contract as OpenAPI. The endpoints below are the proposed initial resource surface, not a substitute for serializer-level field schemas.

## 2. Authentication and Organization Context

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/login` | Authenticate and issue access/refresh credentials |
| POST | `/auth/refresh` | Rotate/refresh credentials |
| POST | `/auth/logout` | Revoke refresh/session credentials |
| POST | `/auth/password/forgot` | Start account recovery without account enumeration |
| POST | `/auth/password/reset` | Complete tokenized password reset |
| GET | `/auth/me` | Current user profile and memberships |
| PATCH | `/auth/me` | Update allowed profile fields |
| GET | `/organizations` | List organizations where current user has active membership |
| POST | `/organizations` | Create organization and owner membership |
| GET/PATCH | `/organizations/{organization_id}` | Read/update organization settings (authorized admin) |
| GET | `/organizations/{organization_id}/members` | List members (authorized role) |
| POST | `/organizations/{organization_id}/invitations` | Invite a member |
| POST | `/invitations/accept` | Accept an invitation |
| PATCH | `/organizations/{organization_id}/members/{membership_id}` | Change role/status (cannot remove last owner) |

Authentication endpoints are rate-limited. If refresh tokens use cookies, implement CSRF defenses, `Secure`, `HttpOnly`, and appropriate `SameSite` policy. Do not return or accept a client-assigned role as authority.

## 3. Module Endpoints

### Customers

- `GET /customers` (search, status, page); `POST /customers`
- `GET /customers/{id}`; `PATCH /customers/{id}`; `DELETE /customers/{id}` (archive, if policy permits)
- `GET /customers/{id}/invoices`; `GET /customers/{id}/activity`

### Employees

- `GET /employees`; `POST /employees`
- `GET /employees/{id}`; `PATCH /employees/{id}`; `POST /employees/{id}/deactivate`
- `GET /employees/{id}/attendance`; `GET /employees/{id}/tasks`
- `GET /departments`; `POST /departments`; `PATCH /departments/{id}` (optional normalized department resource)

### Attendance

- `GET /attendance` (employee, status, from/to filters); `POST /attendance/clock-in`; `POST /attendance/clock-out`
- `GET /attendance/{id}`; `PATCH /attendance/{id}` (correction request, not silent rewrite)
- `POST /attendance/{id}/approve`; `POST /attendance/{id}/reject`
- `GET /attendance/schedules`; `POST /attendance/schedules`; `PATCH /attendance/schedules/{id}`

### Tasks

- `GET /tasks` (status, assignee, priority, due date, customer); `POST /tasks`
- `GET /tasks/{id}`; `PATCH /tasks/{id}`; `POST /tasks/{id}/complete`; `POST /tasks/{id}/reopen`
- `GET /tasks/{id}/comments`; `POST /tasks/{id}/comments`
- `GET /tasks/{id}/activity`

### Invoices

- `GET /invoices` (status, customer, due range); `POST /invoices` (draft)
- `GET /invoices/{id}`; `PATCH /invoices/{id}` (draft only)
- `POST /invoices/{id}/issue`; `POST /invoices/{id}/void` (reason and permission required)
- `GET /invoices/{id}/pdf` (authorized download or short-lived signed URL)
- `POST /invoices/{id}/send` (enqueue configured email/WhatsApp delivery; return `202` job/delivery status)
- `GET /invoices/{id}/payments`; `GET /invoices/{id}/activity`

Invoice numbering, tax calculation, and immutability rules must be enforced server-side and covered by tests. Generate PDFs with ReportLab from persisted invoice snapshots.

### Payments

- `GET /payments` (status, customer, date range); `POST /payments` (record received payment)
- `GET /payments/{id}`; `PATCH /payments/{id}` (only allowed non-financial metadata)
- `POST /payments/{id}/allocations`; `DELETE /payments/{id}/allocations/{allocation_id}` (authorized reversal, audited)
- `POST /payments/{id}/refunds` (only when refund policy/provider is defined)
- `GET /payments/{id}/activity`

A future payment gateway adds provider-specific checkout and signed webhook endpoints, for example `POST /integrations/payments/{provider}/webhook`. Verify signatures and idempotency before changing payment state. No payment gateway is assumed in this design.

### Notifications

- `GET /notifications` (unread, category, date); `POST /notifications/{id}/read`
- `POST /notifications/read-all`; `GET /notification-preferences`; `PATCH /notification-preferences`
- `GET /notifications/deliveries/{id}` (authorized delivery status)
- `POST /webhooks/whatsapp` (provider verification/challenge and signed delivery-status callbacks as required by Meta)

### Automation

- `GET /automation/rules`; `POST /automation/rules`
- `GET /automation/rules/{id}`; `PATCH /automation/rules/{id}`; `DELETE /automation/rules/{id}` (disable/archive)
- `POST /automation/rules/{id}/enable`; `POST /automation/rules/{id}/disable`
- `POST /automation/rules/{id}/test` (dry run; must not perform external side effects)
- `GET /automation/runs`; `GET /automation/runs/{id}`; `POST /automation/runs/{id}/retry` (authorized, idempotent)

Rule trigger/condition/action fields use versioned allow-listed schemas. Never accept Python, SQL, shell, or arbitrary template code as an automation definition.

### Analytics

- `GET /analytics/overview` (date range, timezone)
- `GET /analytics/revenue`; `GET /analytics/invoices`; `GET /analytics/customers`; `GET /analytics/attendance`; `GET /analytics/tasks`
- `GET /analytics/timeseries/{metric}` (bounded interval and approved metric names)

Analytics are organization-scoped and permission-filtered. Responses contain aggregation values, not unrestricted raw employee/customer data. Apply consistent definitions for revenue, outstanding balance, and date boundaries.

### AI Assistant

- `GET /ai/conversations`; `POST /ai/conversations`
- `GET /ai/conversations/{id}`; `DELETE /ai/conversations/{id}` (per retention policy)
- `POST /ai/conversations/{id}/messages` (enqueue or stream response; apply rate/budget limits)
- `GET /ai/conversations/{id}/messages`
- `GET /ai/actions/{id}`; `POST /ai/actions/{id}/confirm`; `POST /ai/actions/{id}/cancel`

The AI service may only call explicitly registered tools. Each tool independently checks the user's authorization and organization scope; write actions require confirmation unless a reviewed low-risk policy says otherwise. Do not expose API keys, hidden prompts, unrestricted SQL, or data outside the user's permissions to the model. Minimize/redact provider-bound data and define retention before launch.

### Reports

- `GET /reports/definitions`; `POST /reports/{report_type}/jobs`
- `GET /reports/jobs`; `GET /reports/jobs/{id}`; `POST /reports/jobs/{id}/cancel`
- `GET /reports/jobs/{id}/download` (short-lived authorized URL, after completion)

Large PDF/CSV reports run asynchronously. Validate report type, parameters, date range, and export permissions. Never return a permanent public artifact URL.

### System and operations

- `GET /health/live` (process liveness only)
- `GET /health/ready` (dependency readiness; protect detailed diagnostics)
- `GET /openapi.json` or `/schema/` (non-production access may be restricted)

## 4. Roles and Permission Summary

Permissions are evaluated as role capability plus active membership plus tenant/object scope. This table is a starting point; final policy should be agreed before coding.

| Capability | Owner | Admin | Manager | Accountant | HR Manager | Employee | Viewer |
|---|---:|---:|---:|---:|---:|---:|---:|
| Organization settings and billing configuration | Full | Manage | Read | Read | Read | No | Read |
| Members and role assignment | Full | Manage (not last owner) | No | No | No | No | No |
| Customers | Full | Full | Manage | Read | Read | Assigned/limited | Read |
| Employees and sensitive HR fields | Full | Limited | Team fields | No | Manage | Own profile only | No |
| Attendance | Full | Full | Team approve | No | Manage/approve | Own records | Read aggregate/allowed |
| Tasks | Full | Full | Team manage | Read | Read | Assigned tasks | Read |
| Invoices and payment records | Full | Full | Read | Manage | No | No | Read |
| Automation rules | Full | Manage | Manage within allowed scope | Limited | Limited | No | Read |
| Analytics and reports | Full | Full | Team scope | Financial scope | HR scope | Own/assigned only | Read-only scoped |
| AI assistant | Full | Full | Allowed data scope | Financial scope | HR scope | Own/assigned scope | Read-only scope |

“Full” remains tenant-scoped. Owner/admin capabilities do not imply access to another organization. Support staff access, if introduced, must be time-bound, approved, and audited.

## 5. External Webhooks and Integrations

- **WhatsApp Cloud API:** outbound messages are queued; use approved templates where required, consent/opt-out checks, provider IDs, delivery callbacks, and retry limits. Verify webhook challenge/signature according to current Meta requirements. Store credentials in a secret manager.
- **Email SMTP:** send through an adapter; configure TLS, sender identity, bounce/error handling where supported, and delivery status. Do not block user requests on SMTP.
- **OpenAI API:** send only minimum necessary context; enforce tenant/user authorization before retrieval; redact sensitive data; set timeouts, token limits, rate/budget caps, and audit metadata. Treat model output as untrusted input.
- **ReportLab:** generate server-side PDFs from authorized stored snapshots; escape/validate user-supplied text and store artifacts privately.
- **Payment provider:** not selected. Before adding one, define signed webhook verification, event idempotency, charge/refund lifecycle, and reconciliation.

## 6. API Security and Operational Requirements

Use HTTPS, strict CORS allow-listing, CSRF protection when cookie-authenticated, request size/time limits, rate limits, secure headers, and structured redacted logs. Protect against IDOR by organization-scoping every queryset and validating related-object ownership. Test cross-tenant denial for each module. Keep audit records for role changes, attendance corrections/approvals, invoice issue/void, payment allocation/refund, automation changes, exports, and AI tool execution.

## 7. API Contract Acceptance Criteria

Before implementation is considered API-ready: publish OpenAPI schemas including request/response/error examples; define pagination and filter behavior; define permission per operation; document asynchronous status/polling behavior; specify idempotency/retry semantics; and add contract tests for authentication, tenant isolation, and financial invariants.
