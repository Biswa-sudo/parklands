<?php

declare(strict_types=1);

final class HealthController
{
    public function index(): array
    {
        $databaseStatus = 'not_configured';
        $missingVariables = [];

        try {
            $config = Config::load();
            $databaseConfig = $config['database'] ?? [];

            $environmentNames = [
                'host' => 'DB_HOST',
                'port' => 'DB_PORT',
                'dbname' => 'DB_NAME',
                'username' => 'DB_USER',
                'password' => 'DB_PASS',
            ];

            foreach (array_keys($environmentNames) as $key) {
                if (trim((string) ($databaseConfig[$key] ?? '')) === '') {
                    $missingVariables[] = $environmentNames[$key];
                }
            }

            if ($missingVariables !== []) {
                $databaseStatus = 'missing_configuration';
            } else {
                $database = new Database();
                $databaseStatus = $database->ping() ? 'connected' : 'unavailable';
            }
        } catch (Throwable) {
            $databaseStatus = 'unavailable';
        }

        return [
            'status' => 'ok',
            'app' => 'SolarCRM API',
            'php_version' => PHP_VERSION,
            'timestamp' => gmdate('c'),
            'database' => $databaseStatus,
            'missing_database_variables' => $missingVariables,
            'message' => 'Backend health endpoint is online.',
        ];
    }
}
