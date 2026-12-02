# ParkLands CRM User Approval System

## Scope

This document describes the registration approval workflow added to the existing ParkLands CRM backend and UI.

Production database: `u726398334_parklands`

No migration or data change is executed automatically.

## Database migration

Execute only after backing up the database:

`database/migrations/003_add_user_approval.sql`

The migration:

- Adds `approval_status` with `pending`, `approved`, and `rejected` values.
- Adds `rejection_reason`, `approved_by`, `approved_at`, `rejected_by`, and `rejected_at`.
- Keeps `is_active` separate from approval status.
- Keeps all existing users approved, including owner accounts.
- Does not recreate or delete users or CRM tables.

## Registration workflow

Public registration:

1. Validates name, email, and password.
2. Rejects duplicate emails.
3. Creates a password hash with `password_hash()`.
4. Creates a `telecaller` account with `is_active = 1`.
5. Sets `approval_status = pending`.
6. Returns a pending-registration success response.
7. Does not create an authenticated session.

## Login workflow

Login validates credentials first. It then applies these rules:

- `pending`: HTTP 403, code `account_pending`.
- `rejected`: HTTP 403, code `account_rejected`.
- `is_active = 0`: HTTP 403, code `account_inactive`.
- `approved` plus active: normal authenticated session.

Protected APIs use `AuthMiddleware` to re-check the database approval and active state for each request.

## Owner administration APIs

All endpoints require authentication and the `owner` role.

- `GET /api/admin/users`
- `GET /api/admin/users/pending`
- `GET /api/admin/users/statistics`
- `GET /api/admin/users/{id}`
- `POST /api/admin/users/{id}/approve`
- `POST /api/admin/users/{id}/reject`

`GET /api/admin/users` supports `search` and `filter` query parameters:

- `all`
- `pending`
- `approved`
- `rejected`
- `inactive`

POST endpoints require the existing X-CSRF-Token header behavior.

## Audit trail

Approval and rejection actions create `audit_logs` entries with:

- Acting owner user ID
- Target user ID
- Previous approval status
- New approval status
- Optional rejection reason
- IP address
- Timestamp

## UI

The authentication page shows:

- Pending Approval account status.
- Rejected account status.
- Registered email.
- Optional rejection reason.
- A status-check action.

The owner-only Administration section contains:

- User summary cards.
- Search and status filters.
- Pending approval actions.
- Confirmation prompts.
- Success and error notices.

## Security

- Public registration cannot assign `owner` role.
- Owner approval endpoints cannot be called by telecallers.
- Owners cannot approve or reject their own account through this workflow.
- Owner accounts cannot be changed by approval actions.
- Passwords are stored only as password hashes.
- Pending and rejected users receive no login session.
- Protected requests re-check database state.
- All admin mutations use prepared statements and audit logging.

## Deployment checklist

1. Back up `u726398334_parklands`.
2. Import `database/migrations/003_add_user_approval.sql` manually.
3. Verify existing owner and users remain approved.
4. Upload updated PHP backend files.
5. Rebuild and upload the existing React UI after approval.
6. Test owner login before public registration testing.
7. Test pending, approved, rejected, inactive, and telecaller cases.

Do not run destructive SQL or delete existing records.
