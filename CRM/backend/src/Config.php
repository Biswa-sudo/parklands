<?php

declare(strict_types=1);

final class Config
{
    /**
     * @return array<string, mixed>
     */
    public static function load(): array
    {
        $configPath = __DIR__ . '/../config/config.php';
        $config = file_exists($configPath) ? require $configPath : [];
        $config = is_array($config) ? $config : [];
        $environment = self::loadEnvironment();

        $config['database'] = [
            'host' => self::environmentValue($environment, 'DB_HOST') ?: 'localhost',
            'port' => (int) (self::environmentValue($environment, 'DB_PORT') ?: 3306),
            'dbname' => self::environmentValue($environment, 'DB_NAME') ?: 'u726398334_parklands',
            'username' => self::environmentValue($environment, 'DB_USER'),
            'password' => self::environmentValue($environment, 'DB_PASS'),
            'charset' => 'utf8mb4',
        ];
        $config['app']['env'] = self::environmentValue($environment, 'SOLARCRM_ENV') ?: ($config['app']['env'] ?? 'development');
        $config['app']['base_url'] = self::environmentValue($environment, 'SOLARCRM_BASE_URL') ?: ($config['app']['base_url'] ?? '');

        $allowedOriginsEnvironment = self::environmentValue($environment, 'SOLARCRM_ALLOWED_ORIGINS');
        if ($allowedOriginsEnvironment !== '') {
            $config['cors']['allowed_origins'] = array_values(array_filter(array_map(
                'trim',
                explode(',', $allowedOriginsEnvironment),
            )));
        }

        $sessionName = self::environmentValue($environment, 'SOLARCRM_SESSION_NAME');
        $sessionLifetime = self::environmentValue($environment, 'SOLARCRM_SESSION_LIFETIME');
        $sessionSecure = self::environmentValue($environment, 'SOLARCRM_SESSION_SECURE');
        $sessionSameSite = self::environmentValue($environment, 'SOLARCRM_SESSION_SAME_SITE');

        if ($sessionName !== '') {
            $config['session']['name'] = $sessionName;
        }
        if ($sessionLifetime !== '') {
            $config['session']['lifetime'] = (int) $sessionLifetime;
        }
        if ($sessionSecure !== '') {
            $config['session']['secure'] = filter_var($sessionSecure, FILTER_VALIDATE_BOOLEAN);
        }
        if ($sessionSameSite !== '') {
            $config['session']['samesite'] = $sessionSameSite;
        }

        return $config;
    }

    private static function loadEnvironment(): array
    {
        $environment = [];
        $keys = [
            'DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASS',
            'SOLARCRM_ENV', 'SOLARCRM_BASE_URL', 'SOLARCRM_ALLOWED_ORIGINS',
            'SOLARCRM_SESSION_NAME', 'SOLARCRM_SESSION_LIFETIME',
            'SOLARCRM_SESSION_SECURE', 'SOLARCRM_SESSION_SAME_SITE',
            'SOLARCRM_ENV_FILE',
        ];

        foreach ($keys as $key) {
            $value = getenv($key);
            if ($value !== false && $value !== '') {
                $environment[$key] = $value;
                continue;
            }

            if (isset($_ENV[$key]) && $_ENV[$key] !== '') {
                $environment[$key] = (string) $_ENV[$key];
                continue;
            }

            if (isset($_SERVER[$key]) && $_SERVER[$key] !== '') {
                $environment[$key] = (string) $_SERVER[$key];
            }
        }

        $environmentFile = $environment['SOLARCRM_ENV_FILE'] ?? '';
        if ($environmentFile === '' && isset($_SERVER['DOCUMENT_ROOT'])) {
            $documentRoot = rtrim((string) $_SERVER['DOCUMENT_ROOT'], '/\\');
            $directory = realpath(__DIR__ . '/../../..') ?: __DIR__ . '/../../..';

            for ($depth = 0; $depth < 6; $depth++) {
                $candidate = rtrim((string) $directory, '/\\') . '/.solarcrm.env';
                $candidateRealPath = realpath($candidate);

                if ($candidateRealPath !== false && is_readable($candidateRealPath)) {
                    $isInsideDocumentRoot = str_starts_with($candidateRealPath, $documentRoot . '/')
                        || $candidateRealPath === $documentRoot;
                    if (!$isInsideDocumentRoot) {
                        $environmentFile = $candidateRealPath;
                        break;
                    }
                }

                $parent = dirname((string) $directory);
                if ($parent === $directory) {
                    break;
                }
                $directory = $parent;
            }
        }

        if ($environmentFile !== '' && is_readable($environmentFile)) {
            foreach (self::parseEnvironmentFile($environmentFile) as $key => $value) {
                if (!array_key_exists($key, $environment)) {
                    $environment[$key] = $value;
                }
            }
        }

        return $environment;
    }

    private static function parseEnvironmentFile(string $path): array
    {
        $values = [];
        $lines = @file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        if ($lines === false) {
            return $values;
        }

        foreach ($lines as $line) {
            $line = trim($line);
            if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
                continue;
            }

            [$key, $value] = explode('=', $line, 2);
            $key = trim($key);
            $value = trim($value);

            if (strlen($value) >= 2) {
                $first = $value[0];
                $last = $value[strlen($value) - 1];
                if (($first === '"' && $last === '"') || ($first === "'" && $last === "'")) {
                    $value = substr($value, 1, -1);
                }
            }

            if ($key !== '') {
                $values[$key] = $value;
            }
        }

        return $values;
    }

    private static function environmentValue(array $environment, string $key): string
    {
        $value = getenv($key);
        if ($value !== false && $value !== '') {
            return $value;
        }
        if (isset($_ENV[$key]) && $_ENV[$key] !== '') {
            return (string) $_ENV[$key];
        }
        if (isset($_SERVER[$key]) && $_SERVER[$key] !== '') {
            return (string) $_SERVER[$key];
        }
        return $environment[$key] ?? '';
    }
}
