# Hostinger Backend Integration

## Database identity

- Database: `u726398334_parklands`
- Username: `u726398334_parklands`
- Password: configured only through `DB_PASS`
- Host and port: must be supplied by the Hostinger PHP runtime or deployment environment

The database password must never appear in source code, frontend code, logs, documentation, Git, or terminal output.

## PDO configuration

The PHP backend reads the following environment variables through `backend/src/Config.php`:

- `DB_HOST`
- `DB_NAME`
- `DB_USER`
- `DB_PASS`
- `DB_PORT`

`backend/src/Database.php` creates a PDO MySQL connection using `utf8mb4`, native prepared statements, and exception mode. Low-level PDO exceptions are converted to a generic server error.

## Connection test

Run only in a PHP CLI environment after setting the variables:

```bash
php backend/bin/test-database.php
```

The test verifies:

- PDO connection and `SELECT 1`
- Database character set configuration
- `FOREIGN_KEY_CHECKS`
- Availability of all seven required tables
- InnoDB engine for each table

It does not print host, username or password values.

## Hostinger PHP runtime

For PHP deployed on the same Hostinger server, `DB_HOST` is commonly `localhost`, but the exact value must come from Hostinger's database connection information. `DB_PORT` is commonly `3306`. Do not assume remote access rules for production.

Configure variables using the Hostinger PHP environment/advanced settings, a process manager, or a server-protected configuration mechanism. `.env` files are not automatically loaded by PHP.

## API compatibility

The actual tables match the existing controllers for the core business fields:

- `users`: login, registration, role, active state, password hash and last login
- `leads`: lead fields, assignment, audit IDs, archive state
- `call_logs`: lead, user, outcome, notes and call time
- `follow_ups`: lead, optional call log, assignee, creator, due time and status
- `audit_logs`: server activity audit records
- `login_attempts`: login rate limiting

No table recreation or destructive SQL is required.

## Outstanding backend differences

1. Public registration creates `telecaller` accounts; owner creation should use the CLI bootstrap.
2. `requireRole()` exists, but no controller currently calls it. Add owner-only authorization at endpoint implementation time if owner-only APIs are introduced.
3. The follow-up controller accepts a status but does not validate the enum or update `completed_at`/`cancelled_at` timestamps.
4. Lead assignment is resolved by user name in one controller path. Future integration should prefer `assignedToId` or expose a team API.
5. Call outcome values should be normalized across frontend, PHP and database; the table currently stores free-text values while PHP/React have lists.
6. `team_members` has no current API endpoint.
7. Dashboard and reports are calculated from database records and need no report-summary tables.

## Owner bootstrap

Create the first owner account once, outside HTTP:

```bash
export SOLARCRM_OWNER_EMAIL='owner@example.com'
read -rsp 'Owner password: ' SOLARCRM_OWNER_PASSWORD; echo
export SOLARCRM_OWNER_PASSWORD
php backend/bin/create-owner.php
unset SOLARCRM_OWNER_PASSWORD
```

The command hashes the password using `password_hash()`, creates or updates only the existing owner account policy, and prints neither the password nor password hash.

## Security notes

- Protected APIs call `AuthMiddleware::requireAuth()`.
- Password verification uses `password_verify()`.
- Login failures are recorded by `login_attempts` and throttled by `RateLimiter`.
- Sessions use an HttpOnly cookie and regenerate session ID after login.
- CSRF verification applies to state-changing API calls except login/register/logout paths.
- PDO uses prepared statements and native prepared mode.
- Database errors are reduced to generic API or CLI messages.

## Not changed

- React source and UI
- localStorage persistence
- Existing database tables
- Frontend API integration
