# Database Design

## 1. Design Principles

- PostgreSQL is the authoritative store for business data; Redis is not a system of record.
- Use UUID primary keys for externally referenced entities, UTC `timestamptz` for instants, and organization-local time zones for display/scheduling.
- Every tenant-owned record carries an `organization_id` directly or through a parent relationship that is enforced by service validation and tenant-scoped queries.
- Use `NUMERIC`/Django `DecimalField` for amounts, plus an ISO 4217 currency code. Never represent money as a float.
- Prefer explicit status transitions and append-only records for financial/audit history. Soft deletion is for recoverable operational records only; legal retention requirements take precedence.
- Add database constraints and indexes for invariants and common access paths, not only serializer validation.

## 2. Entity Relationship Overview

```mermaid
erDiagram
  USER ||--o{ MEMBERSHIP : joins
  ORGANIZATION ||--o{ MEMBERSHIP : has
  ORGANIZATION ||--o{ CUSTOMER : owns
  ORGANIZATION ||--o{ EMPLOYEE : employs
  ORGANIZATION ||--o{ TASK : contains
  ORGANIZATION ||--o{ INVOICE : issues
  CUSTOMER ||--o{ INVOICE : billed
  INVOICE ||--|{ INVOICE_LINE : contains
  INVOICE ||--o{ PAYMENT_ALLOCATION : settled_by
  PAYMENT ||--o{ PAYMENT_ALLOCATION : allocates
  ORGANIZATION ||--o{ PAYMENT : records
  EMPLOYEE ||--o{ ATTENDANCE_RECORD : logs
  ORGANIZATION ||--o{ ATTENDANCE_RECORD : owns
  TASK }o--o| EMPLOYEE : assigned_to
  TASK }o--o| USER : created_by
  ORGANIZATION ||--o{ AUTOMATION_RULE : configures
  AUTOMATION_RULE ||--o{ AUTOMATION_RUN : executes
  ORGANIZATION ||--o{ NOTIFICATION : receives
  USER ||--o{ NOTIFICATION : recipient
  ORGANIZATION ||--o{ AI_CONVERSATION : owns
  USER ||--o{ AI_CONVERSATION : starts
  ORGANIZATION ||--o{ REPORT_JOB : requests
```

## 3. Core Tables

### Accounts and organizations

- **`accounts_user`**: `id`, normalized unique `email`, password hash, `first_name`, `last_name`, `is_active`, `is_staff`, `date_joined`, timestamps. Use a custom Django user model from project start. Avoid storing business roles directly on the user.
- **`organizations_organization`**: `id`, `name`, `slug`, `legal_name`, `default_currency`, `timezone`, `locale`, `settings_json` (validated, non-sensitive preferences only), `is_active`, timestamps.
- **`accounts_membership`**: `id`, `organization_id`, `user_id`, `role`, `status`, `joined_at`, `invited_by_id`, timestamps. Unique `(organization_id, user_id)`; indexes `(user_id, status)` and `(organization_id, status)`.
- **`organizations_invitation`** (recommended): organization, email, role, hashed/opaque token, expiry, inviter, accepted/revoked timestamps. Store only a token hash and enforce one active invite per organization/email where appropriate.

Roles start as controlled values (`owner`, `admin`, `manager`, `accountant`, `hr_manager`, `employee`, `viewer`). If customer-specific roles/permissions are required, migrate to `Role` and `RolePermission` tables rather than embedding arbitrary permissions in JSON.

### Customer and employee records

- **`customers_customer`**: organization, display/company name, contact name, email, phone, billing address, tax identifier where lawful, status, notes, created/updated by, timestamps, archived timestamp. Index `(organization_id, status)` and normalized email where useful.
- **`employees_employee`**: organization, optional linked user, employee number, name, work email/phone, job title, department, start/end dates, employment status, manager employee, timestamps. Unique `(organization_id, employee_number)` and `(organization_id, user_id)` when user is non-null. Treat HR fields as sensitive and restrict access.

### Attendance and tasks

- **`attendance_work_schedule`**: organization, name, timezone, weekday/shift configuration, effective dates, active flag. Store recurring local schedule rules distinctly from UTC attendance instants.
- **`attendance_record`**: organization, employee, `clock_in_at`, `clock_out_at` nullable, source, status, notes, submitted_by, approved_by, approved_at, correction metadata, timestamps. Check `clock_out_at IS NULL OR clock_out_at >= clock_in_at`; indexes `(organization_id, employee_id, clock_in_at)` and `(organization_id, status, clock_in_at)`. Prevent concurrent open records per employee with a conditional unique constraint if policy requires one active shift.
- **`tasks_task`**: organization, title, description, status, priority, due_at, creator user, assignee employee and/or user, customer optional, completed_at, timestamps, archived_at. Index `(organization_id, status, due_at)` and `(organization_id, assignee, status)`.
- **`tasks_comment` / `tasks_activity`**: task, author, content or event type/payload, timestamps. Keep activity history append-only; scope via task organization.

### Invoices and payments

- **`invoices_invoice`**: organization, customer, unique organization-scoped invoice number, status (`draft`, `issued`, `partially_paid`, `paid`, `void`, `overdue` derived/managed by explicit transitions), issue/due dates, currency, subtotal/tax/discount/total, amount paid or derived allocation total, billing-address and customer identity snapshots, notes/terms, created_by, timestamps. Unique `(organization_id, invoice_number)`; indexes `(organization_id, status, due_date)` and `(organization_id, customer_id, issue_date)`.
- **`invoices_invoice_line`**: invoice, description, quantity, unit price, tax rate/amount, discount, line total, position. Use fixed precision; preserve applied tax/price snapshots so later catalog changes cannot rewrite issued invoices.
- **`payments_payment`**: organization, customer, amount, currency, received_at, method, status, external reference, provider, idempotency key, recorded_by, notes, timestamps. Unique `(organization_id, idempotency_key)` when supplied; indexes `(organization_id, received_at)` and `(organization_id, status)`.
- **`payments_payment_allocation`**: payment, invoice, allocated amount, created_at, created_by. Validate same organization and currency, positive amount, and allocation not exceeding available payment/invoice balance within a database transaction. A payment can allocate across invoices; an invoice can have multiple payments.
- **`payments_refund`** (when refunds are in scope): payment, amount, status, reason, provider reference, requested/processed by, timestamps. Model as a separate auditable event, not by deleting or overwriting the payment.

### Notifications and automation

- **`notifications_notification`**: organization, recipient user, category, title, body, resource type/id, read_at, created_at, expiry. Index `(recipient_id, read_at, created_at)` and `(organization_id, created_at)`.
- **`notifications_delivery`**: notification, channel (`email`, `whatsapp`), provider/message ID, status, attempts, last_error_code, sent/delivered timestamps, created/updated. Avoid persisting provider secrets or unnecessary message content.
- **`automation_rule`**: organization, name, enabled, trigger type, condition/action JSON validated against versioned schemas, timezone, created_by, timestamps, version. JSON describes configuration; it is not executable code.
- **`automation_run`**: organization, rule, trigger event/idempotency key, status, started/finished timestamps, safe input/output summary, error code, attempt count. Unique `(organization_id, idempotency_key)`; index `(organization_id, status, started_at)`.
- **`shared_outbox_event`**: event ID, organization, event type/version, aggregate type/id, payload, created_at, dispatched_at, attempts, last_error. Add an index on undispatched events. Keep payload minimized and versioned.

### AI, reports, audit, and operational data

- **`ai_assistant_conversation`**: organization, user, title, model identifier, status, created/updated timestamps. Verify membership on every access.
- **`ai_assistant_message`**: conversation, role, content, token usage, provider request ID, redacted metadata, created_at. Define retention and deletion policy; avoid logging secrets or unnecessary HR/payment data.
- **`ai_assistant_action_request`**: conversation, requested tool/action, validated arguments, authorization result, confirmation state, execution result reference, timestamps. Side-effectful operations require explicit permission and, by default, user confirmation.
- **`reports_report_job`**: organization, requester, report type, parameters (validated), status, artifact object key, expiry, error code, timestamps. Store private object key, never a public permanent URL.
- **`audit_audit_event`**: organization, actor, action, entity type/id, timestamp, request/correlation ID, minimally necessary before/after summary. Restrict mutation/delete privileges; exclude passwords, tokens, and sensitive full payloads.

## 4. Relationships and Invariants

- One user can have many organization memberships; one organization has many users. A record is visible only to an authorized active member of its owning organization.
- Customer, employee, task, invoice, payment, notification, rule, run, conversation, and report job records are organization-owned. Cross-organization foreign-key combinations must be rejected even if each referenced row exists.
- An invoice belongs to one customer and contains one or more lines after issue. Issued financial snapshots are immutable except through explicit credit/void workflows.
- Payment allocation is the join between payments and invoices. For each allocation, payment, invoice, customer policy, organization, and currency must be compatible.
- Employee profile may link to one user. Deactivating employment should not delete the user or historical attendance.
- Attendance corrections should preserve the original values and the correcting actor/time in audit history.
- Automation execution is repeatable and idempotent. Persist run status so retries do not duplicate external messages or financial actions.
- All cross-app references use explicit Django foreign keys where apps share the database; app-owned operations still go through the owning app's service layer.

## 5. Indexing and Query Patterns

Every tenant-scoped list should begin with `organization_id` in its filter and commonly its composite index. Add indexes for status/date dashboards, assignee task queues, invoice due dates, employee attendance timelines, unread notifications, and queued outbox/report jobs. Use `EXPLAIN (ANALYZE, BUFFERS)` against representative production-like data before adding speculative indexes. Use pagination for list APIs and bounded date ranges for analytics.

## 6. Retention and Migration Notes

- Choose retention rules for audit events, AI conversation content, notifications, delivery attempts, and generated artifacts before launch.
- Use migrations for schema changes; deploy additive/backward-compatible changes before code paths that depend on them, then remove obsolete fields in a later release.
- Avoid cascading deletes from organizations across financial/audit history. Prefer deactivation and a reviewed tenant data export/deletion workflow.
- Validate backup restoration and tenant export/deletion behavior before production.

## 7. Decisions Needed Before Schema Freeze

Confirm currency/tax and invoice numbering rules, whether refunds or payment gateway charges are in scope, custom-role requirements, attendance approval/schedule policies, employee/customer data retention, organization deletion policy, and whether an employee can also be a customer contact. These decisions may change constraints or entities and should be resolved before the initial migrations are treated as stable.
