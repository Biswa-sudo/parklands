<?php

declare(strict_types=1);

final class Database
{
    private PDO $connection;

    public function __construct(?array $config = null)
    {
        $resolvedConfig = $config ?? Config::load();
        $databaseConfig = $resolvedConfig['database'] ?? [];
        foreach (['host', 'port', 'dbname', 'username', 'password'] as $key) {
            $value = $databaseConfig[$key] ?? '';
            if (trim((string) $value) === '') {
                throw new RuntimeException('Database environment configuration is incomplete.', 500);
            }
        }

        $dsn = sprintf(
            'mysql:host=%s;port=%d;dbname=%s;charset=%s',
            $databaseConfig['host'],
            (int) $databaseConfig['port'],
            $databaseConfig['dbname'],
            $databaseConfig['charset'] ?? 'utf8mb4',
        );

        try {
            $this->connection = new PDO(
                $dsn,
                $databaseConfig['username'] ?? '',
                $databaseConfig['password'] ?? '',
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                ],
            );
        } catch (PDOException) {
            throw new RuntimeException('Database connection unavailable.', 500);
        }
    }

    public function getConnection(): PDO
    {
        return $this->connection;
    }

    public function ping(): bool
    {
        try {
            $this->connection->query('SELECT 1');
            return true;
        } catch (Throwable) {
            return false;
        }
    }
}
