# ParkLands CRM – Hostinger Database Integration Audit

## 1. Project analysis

The React UI is a Vite/TypeScript application. The business data is currently browser-persisted in localStorage. The PHP backend is an existing session-authenticated API backed by PDO/MySQL.

Frontend persistence keys:

- `solarcrm.leads`
- `solarcrm.call-records`
- `solarcrm.follow-ups`
- `solarcrm-team-members`
- `solarcrm-theme`

The backend routes are implemented in `backend/public/index.php`. Authentication, leads, call logs, follow-ups, dashboard and reports are protected by the session middleware where applicable.

## 2. Screenshot/configuration status

The database creation form confirms:

- DB_NAME: `u726398334_parklands`
- DB_USER: `u726398334_parklands`
- DB_PASS: provided privately; intentionally not stored or printed
- DB_HOST: pending final Hostinger deployment/connection details
- DB_PORT: pending final Hostinger deployment/connection details

Do not configure or test against production until DB_HOST and DB_PORT are supplied. Passwords must never be added to source files or logs.

## 3. Proposed tables

- `users`: authenticated owner/telecaller accounts and password hashes.
- `team_members`: existing free-text team display names, optionally linked to a user.
- `leads`: customer leads and assignment/archive state.
- `call_logs`: logged calls and call outcome history.
- `follow_ups`: due follow-up tasks/reminders.
- `audit_logs`: server-side change/activity audit records.
- `login_attempts`: login throttling and security records.

Existing dashboard and report values are calculated from leads/call logs/follow-ups and do not require separate report tables.

## 4. SQL deliverable

Exact script location:

`database/parklands_crm_setup.sql`

The script:

- Uses InnoDB and utf8mb4.
- Creates tables in dependency order.
- Defines primary/unique/foreign keys and indexes.
- Does not create or delete the Hostinger database.
- Does not insert users or plaintext passwords.
- Is intended for import into an already selected Hostinger database.

## 5. Database verification SQL

```sql
SHOW TABLES;

SHOW CREATE TABLE users;
SHOW CREATE TABLE team_members;
SHOW CREATE TABLE leads;
SHOW CREATE TABLE call_logs;
SHOW CREATE TABLE follow_ups;
SHOW CREATE TABLE audit_logs;
SHOW CREATE TABLE login_attempts;
```

Optional post-import count verification:

```sql
SELECT 'users' AS table_name, COUNT(*) AS row_count FROM users
UNION ALL SELECT 'team_members', COUNT(*) FROM team_members
UNION ALL SELECT 'leads', COUNT(*) FROM leads
UNION ALL SELECT 'call_logs', COUNT(*) FROM call_logs
UNION ALL SELECT 'follow_ups', COUNT(*) FROM follow_ups
UNION ALL SELECT 'audit_logs', COUNT(*) FROM audit_logs
UNION ALL SELECT 'login_attempts', COUNT(*) FROM login_attempts;
```

## 6. Secure PHP configuration

Database credentials are read only from environment variables:

- `DB_HOST`
- `DB_NAME`
- `DB_USER`
- `DB_PASS`
- `DB_PORT`

The non-secret example is `backend/.env.example`. Credentials are not placed in React or in committed PHP files. The central loader `backend/src/Config.php` rejects incomplete database configuration and `backend/src/Database.php` hides low-level PDO connection details.

Hostinger may expose environment variables through its PHP settings, startup environment, or a hosting-specific configuration mechanism. A PHP `.env` file alone is not automatically loaded.

## 7. Backend compatibility

Compatible/implemented:

- Login, logout, current-user, signup and CSRF flows.
- Lead create/list/show/update/archive/restore.
- Call-log list/create and optional follow-up creation.
- Follow-up list/update.
- Dashboard summary.
- Report summary.

Schema mismatches discovered:

- Existing call outcomes are not constrained consistently; the frontend accepts a larger UI list while PHP has partial validation mapping. Normalize outcome values before frontend integration.
- The backend follow-up update accepts any status text and does not update completed/cancelled timestamps. Validation and timestamp updates are incomplete.
- Lead assignment maps by `users.name`, which is ambiguous and should move to ID-based payload fields.
- There is no team-member API endpoint yet.
- There is no call-log edit/delete endpoint.
- There is no dedicated follow-up create endpoint; calls can create follow-ups only.
- There is no notification table or notification API; notifications are UI placeholders.
- There is no persisted user preference table; theme remains localStorage.
- No frontend API integration has been started.

## 8. Missing or incomplete functionality

- Team-member CRUD and authenticated account creation via owner UI.
- Call-log update/delete.
- Dedicated follow-up create/reschedule/cancel/completed lifecycle endpoint.
- Lead contact-history API normalization.
- Explicit lead sources/statuses reference tables are not required while PHP and UI enums remain synchronized.
- Duplicate/browser-ID migration tool.
- Server-side role/permission enforcement beyond owner/telecaller checks.
- Database migration tracking table and versioned migrations.

## 9. Manual Hostinger import

1. Log in to Hostinger and open phpMyAdmin.
2. Open the already-created MySQL database; do not run `CREATE DATABASE` from this script.
3. Open the SQL tab.
4. Copy the complete contents of `database/parklands_crm_setup.sql`.
5. Run the script once.
6. Execute the verification queries in section 5.
7. If the database already contains conflicting legacy tables, stop and export a backup before manual reconciliation.

Do not execute this SQL against production automatically.

## 10. Decisions requiring approval

1. Supply DB_HOST, DB_NAME, DB_USER, DB_PASS and DB_PORT from the Hostinger screenshot or control panel.
2. Confirm whether arbitrary team names should remain in `team_members` or whether every member must have a login account.
3. Approve final call-outcome and follow-up status normalization.
4. Approve whether existing localStorage data will be imported manually, in a dry run first, and on which browser profile.
