# Changelog

## 2026-12-01 – Hostinger backend integration preparation

- Prepared environment-variable PDO configuration for Hostinger MySQL.
- Added `backend/bin/test-database.php` for secure, credential-safe CLI connectivity testing.
- Added Hostinger database and owner bootstrap documentation.
- Confirmed the existing seven-table schema is compatible with the current core backend controllers.
- Removed restricted `information_schema` verification queries from the setup SQL.
- Confirmed no React UI or localStorage migration changes were made.

## 2026-12-02 – User registration approval system

- Added a non-destructive approval migration for users.
- Public registration now creates pending telecaller accounts without a session.
- Login and protected APIs re-check approval and active status.
- Added owner-only administration APIs and audit logging.
- Added pending/rejected account UI and owner user-management UI.

## 2026-12-02 – localStorage migration audit

- Audited all browser storage usage under `src/**`.
- Documented CRM keys, team data, theme preference, and migration risks.
- Identified missing team, call-update, follow-up lifecycle, and migration APIs.
- No browser data or application code was modified.
