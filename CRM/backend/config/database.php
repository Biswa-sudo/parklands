<?php

declare(strict_types=1);

$env = getenv();

$required = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASS', 'DB_PORT'];
foreach ($required as $variable) {
    $value = getenv($variable);
    if ($value === false || trim((string) $value) === '') {
        throw new RuntimeException('Database environment configuration is incomplete: ' . $variable);
    }
}

$databaseConfig = [
    'host' => getenv('DB_HOST'),
    'port' => (int) getenv('DB_PORT'),
    'dbname' => getenv('DB_NAME'),
    'username' => getenv('DB_USER'),
    'password' => getenv('DB_PASS'),
    'charset' => 'utf8mb4',
];

return [
    'app' => [
        'name' => 'SolarCRM API',
        'env' => $env['SOLARCRM_ENV'] ?? 'development',
        'base_url' => $env['SOLARCRM_BASE_URL'] ?? 'http://localhost:8080',
    ],
    'database' => $databaseConfig,
    'session' => [
        'name' => $env['SOLARCRM_SESSION_NAME'] ?? 'solarcrm_session',
        'lifetime' => (int) ($env['SOLARCRM_SESSION_LIFETIME'] ?? 3600),
        'secure' => filter_var($env['SOLARCRM_SESSION_SECURE'] ?? 'false', FILTER_VALIDATE_BOOLEAN),
        'httponly' => true,
        'samesite' => $env['SOLARCRM_SESSION_SAME_SITE'] ?? 'Lax',
        'csrf' => true,
    ],
    'cors' => [
        'allowed_origins' => array_filter(array_map('trim', explode(',', (string) ($env['SOLARCRM_ALLOWED_ORIGINS'] ?? 'http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174')))),
        'allow_credentials' => true,
    ],
];
