#!/usr/bin/env php
<?php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    fwrite(STDERR, "This database test must be run from the CLI only.\n");
    exit(1);
}

require_once __DIR__ . '/../src/Config.php';
require_once __DIR__ . '/../src/Database.php';

$requiredTables = [
    'users',
    'team_members',
    'leads',
    'call_logs',
    'follow_ups',
    'audit_logs',
    'login_attempts',
];

try {
    $database = new Database();
    $pdo = $database->getConnection();

    $pdo->query('SELECT 1');

    $config = Config::load();
    $expectedDatabase = (string) ($config['database']['dbname'] ?? '');
    $selectedDatabase = (string) $pdo->query('SELECT DATABASE()')->fetchColumn();
    if ($selectedDatabase === '' || $selectedDatabase !== $expectedDatabase) {
        throw new RuntimeException('The selected database does not match DB_NAME.');
    }

    $databaseCharset = (string) $pdo->query('SELECT @@character_set_database')->fetchColumn();
    $clientCharset = (string) $pdo->query('SELECT @@character_set_client')->fetchColumn();
    $connectionCharset = (string) $pdo->query('SELECT @@character_set_connection')->fetchColumn();
    if ($databaseCharset !== 'utf8mb4' || $clientCharset !== 'utf8mb4' || $connectionCharset !== 'utf8mb4') {
        throw new RuntimeException('A utf8mb4 connection setting is incorrect.');
    }

    $foreignKeysEnabled = (bool) (int) $pdo->query('SELECT @@FOREIGN_KEY_CHECKS')->fetchColumn();

    foreach ($requiredTables as $table) {
        $quotedTable = '`' . str_replace('`', '``', $table) . '`';
        $row = $pdo->query("SHOW TABLE STATUS LIKE " . $pdo->quote($table))->fetch();
        if ($row === false) {
            throw new RuntimeException("Required table is missing: {$table}");
        }

        $engine = strtoupper((string) ($row['Engine'] ?? ''));
        if ($engine !== 'INNODB') {
            throw new RuntimeException("Required table {$table} does not use InnoDB.");
        }

        $pdo->query("SELECT 1 FROM {$quotedTable} LIMIT 1");
    }

    $foreignKeyConstraints = [
        'team_members' => 'fk_team_members_user',
        'leads' => 'fk_leads_assigned_to',
        'call_logs' => 'fk_call_logs_lead',
        'follow_ups' => 'fk_follow_ups_call_log',
        'audit_logs' => 'fk_audit_logs_user',
    ];

    foreach ($foreignKeyConstraints as $table => $constraintName) {
        $createRow = $pdo->query('SHOW CREATE TABLE `' . str_replace('`', '``', $table) . '`')->fetch();
        $createSql = (string) ($createRow['Create Table'] ?? '');
        if (!str_contains($createSql, $constraintName)) {
            throw new RuntimeException("Required foreign key constraint is missing on {$table}.");
        }
    }

    echo "Database connection: OK\n";
    echo "Database UTF-8 configuration: "
        . ((($databaseCharset) === 'utf8mb4') ? 'OK' : 'CHECK')
        . "\n";
    echo "Foreign key checks enabled: " . ($foreignKeysEnabled ? 'YES' : 'NO') . "\n";
    echo "Required foreign key constraints: VERIFIED\n";
    echo "Required tables: 7/7 accessible\n";
    echo "Table engines: InnoDB\n";
    echo "Credentials were not printed.\n";
} catch (Throwable $exception) {
    fwrite(STDERR, "Database test failed: " . $exception->getMessage() . "\n");
    exit(1);
}
