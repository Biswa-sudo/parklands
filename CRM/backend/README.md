# SolarCRM PHP Backend

This folder contains the initial PHP + MySQL backend skeleton for the existing SolarCRM React app.

## Requirements

- PHP 8.2+
- MySQL 8 or MariaDB 10.6+
- PDO MySQL extension enabled
- `php` CLI and `php-cgi`/Apache or Nginx to serve the public directory

## Local development

1. Set `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`, and `DB_PORT` in the PHP runtime environment.
2. Use `backend/.env.example` only as a non-secret configuration reference; a PHP `.env` file is not loaded unless your hosting runtime provides dotenv support.
3. Create the MySQL database and user:

   ```sql
   CREATE DATABASE solarcrm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

   Create the local database user and grant least-privilege access using your local secret manager or SQL client; do not store the password in this repository.

4. Run migrations:

   ```bash
   mysql -u solarcrm -p solarcrm < backend/database/schema.sql
   ```

5. Start the local API server:

   ```bash
   php -S 127.0.0.1:8080 -t backend/public
   ```

6. Verify the health endpoint:

   ```bash
   curl http://127.0.0.1:8080/api/health
   ```

## Security notes

- Keep `backend/config/config.php` out of version control.
- Do not expose database credentials or session details in responses.
- Use secure cookies in production and enable HTTPS.
- Keep CORS restricted to known frontend origins only.

## Current milestone status

Milestone 1 is complete for the architecture audit, schema design, migration files, and the API health endpoint.

Milestone 2 adds a secure session-based authentication flow with login/logout/me endpoints, CSRF token support, owner bootstrap, and login rate limiting. The frontend remains unchanged and continues to use the existing localStorage model until the backend is integrated in later milestones.

## Authoritative owner bootstrap

The supported procedure is the CLI script at `backend/bin/create-owner.php`. The proxy script `backend/bin/bootstrap-owner.php` exists only as a compatibility wrapper and should not be treated as a separate implementation.

## Hostinger database connection

Set these variables in the PHP runtime environment:

- `DB_HOST`
- `DB_NAME=u726398334_parklands`
- `DB_USER=u726398334_parklands`
- `DB_PASS` (never commit or print this value)
- `DB_PORT` (normally `3306`, or use the value shown by Hostinger)

Do not put credentials in `backend/public`, React source, Git, or logs.

Test the database from the CLI:

```bash
php backend/bin/test-database.php
```

Create the first owner account securely:

```bash
export SOLARCRM_OWNER_EMAIL='owner@example.com'
read -rsp 'Owner password: ' SOLARCRM_OWNER_PASSWORD; echo
export SOLARCRM_OWNER_PASSWORD
php backend/bin/create-owner.php
unset SOLARCRM_OWNER_PASSWORD
```

The test and owner commands never print database passwords.
