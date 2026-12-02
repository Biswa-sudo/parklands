<?php

declare(strict_types=1);

final class AdminController
{
    public static function statistics(): void
    {
        AuthMiddleware::requireRole('owner');

        $pdo = (new Database())->getConnection();
        $stats = [
            'total_users' => (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn(),
            'pending_approvals' => (int) $pdo->query("SELECT COUNT(*) FROM users WHERE approval_status = 'pending'")->fetchColumn(),
            'approved_users' => (int) $pdo->query("SELECT COUNT(*) FROM users WHERE approval_status = 'approved'")->fetchColumn(),
            'rejected_users' => (int) $pdo->query("SELECT COUNT(*) FROM users WHERE approval_status = 'rejected'")->fetchColumn(),
            'inactive_users' => (int) $pdo->query('SELECT COUNT(*) FROM users WHERE is_active = 0')->fetchColumn(),
        ];

        Response::success(['statistics' => $stats]);
    }

    public static function index(): void
    {
        AuthMiddleware::requireRole('owner');

        $search = trim((string) ($_GET['search'] ?? ''));
        $filter = strtolower(trim((string) ($_GET['filter'] ?? 'all')));

        $sql = 'SELECT id, name, email, role, is_active, approval_status, rejection_reason, created_at, updated_at, last_login_at, approved_at, rejected_at FROM users WHERE 1=1';
        $params = [];

        if ($search !== '') {
            $sql .= ' AND (LOWER(name) LIKE :search OR LOWER(email) LIKE :search)';
            $params[':search'] = '%' . strtolower($search) . '%';
        }

        if ($filter === 'pending' || $filter === 'approved' || $filter === 'rejected') {
            $sql .= ' AND approval_status = :approval_status';
            $params[':approval_status'] = $filter;
        } elseif ($filter === 'inactive') {
            $sql .= ' AND is_active = 0';
        }

        $sql .= ' ORDER BY created_at DESC, id DESC';

        $pdo = (new Database())->getConnection();
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);

        $items = array_map(static function (array $row): array {
            return [
                'id' => (int) $row['id'],
                'name' => (string) $row['name'],
                'email' => (string) $row['email'],
                'role' => (string) $row['role'],
                'is_active' => (bool) ((int) $row['is_active'] === 1),
                'approval_status' => (string) $row['approval_status'],
                'rejection_reason' => isset($row['rejection_reason']) ? (string) $row['rejection_reason'] : null,
                'created_at' => (string) $row['created_at'],
                'updated_at' => (string) $row['updated_at'],
                'last_login_at' => isset($row['last_login_at']) ? (string) $row['last_login_at'] : null,
                'approved_at' => isset($row['approved_at']) ? (string) $row['approved_at'] : null,
                'rejected_at' => isset($row['rejected_at']) ? (string) $row['rejected_at'] : null,
            ];
        }, $stmt->fetchAll());

        Response::success(['items' => $items]);
    }

    public static function pending(): void
    {
        $_GET['filter'] = 'pending';
        self::index();
    }

    public static function show(string $id): void
    {
        AuthMiddleware::requireRole('owner');
        $pdo = (new Database())->getConnection();
        $stmt = $pdo->prepare('SELECT id, name, email, role, is_active, approval_status, rejection_reason, created_at, updated_at, last_login_at, approved_at, rejected_at FROM users WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => (int) $id]);
        $row = $stmt->fetch();

        if ($row === false) {
            Response::error('User not found.', 404, [], 'user_not_found');
        }

        Response::success(['user' => self::normalizeUser($row)]);
    }

    public static function approve(string $id): void
    {
        AuthMiddleware::requireRole('owner');
        self::changeApproval((int) $id, 'approved', null);
    }

    public static function reject(string $id): void
    {
        AuthMiddleware::requireRole('owner');

        $payload = json_decode((string) file_get_contents('php://input'), true);
        $payload = is_array($payload) ? $payload : [];
        $reason = trim((string) ($payload['reason'] ?? ''));

        if (strlen($reason) > 500) {
            Response::error('Rejection reason must be 500 characters or fewer.', 422, ['reason' => ['Rejection reason is too long.']], 'validation_failed');
        }

        self::changeApproval((int) $id, 'rejected', $reason === '' ? null : $reason);
    }

    private static function changeApproval(int $targetId, string $status, ?string $reason): void
    {
        $currentUserId = (int) ($_SESSION['user']['id'] ?? 0);
        if ($targetId <= 0) {
            Response::error('Invalid user id.', 422, [], 'invalid_user');
        }
        if ($targetId === $currentUserId) {
            Response::error('You cannot change your own approval status.', 403, [], 'self_approval_forbidden');
        }

        $pdo = (new Database())->getConnection();
        $stmt = $pdo->prepare('SELECT id, name, email, role, is_active, approval_status FROM users WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $targetId]);
        $target = $stmt->fetch();

        if ($target === false) {
            Response::error('User not found.', 404, [], 'user_not_found');
        }
        if (strtolower((string) $target['role']) === 'owner') {
            Response::error('Owner accounts cannot be changed through this approval workflow.', 403, [], 'owner_account_forbidden');
        }

        $pdo->beginTransaction();
        try {
            if ($status === 'approved') {
                $update = $pdo->prepare('UPDATE users SET approval_status = :status, rejection_reason = NULL, approved_by = :admin_id, approved_at = NOW(), rejected_by = NULL, rejected_at = NULL, updated_at = NOW() WHERE id = :id');
                $update->execute([':status' => 'approved', ':admin_id' => $currentUserId, ':id' => $targetId]);
            } else {
                $update = $pdo->prepare('UPDATE users SET approval_status = :status, rejection_reason = :reason, approved_by = NULL, approved_at = NULL, rejected_by = :admin_id, rejected_at = NOW(), updated_at = NOW() WHERE id = :id');
                $update->execute([':status' => 'rejected', ':reason' => $reason, ':admin_id' => $currentUserId, ':id' => $targetId]);
            }

            $details = json_encode([
                'target_user_id' => $targetId,
                'target_email' => (string) $target['email'],
                'previous_status' => (string) $target['approval_status'],
                'new_status' => $status,
                'rejection_reason' => $reason,
            ], JSON_UNESCAPED_SLASHES);

            $audit = $pdo->prepare('INSERT INTO audit_logs (user_id, entity_type, entity_id, action, details, ip_address, created_at) VALUES (:user_id, :entity_type, :entity_id, :action, :details, :ip_address, NOW())');
            $audit->execute([
                ':user_id' => $currentUserId,
                ':entity_type' => 'user',
                ':entity_id' => $targetId,
                ':action' => $status === 'approved' ? 'approve_user' : 'reject_user',
                ':details' => $details,
                ':ip_address' => (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown'),
            ]);

            $pdo->commit();
        } catch (Throwable $exception) {
            if ($pdo->inTransaction()) {
                $pdo->rollback();
            }
            throw $exception;
        }

        $message = $status === 'approved' ? 'User approved successfully.' : 'User rejected successfully.';
        Response::success(['status' => $status], $message);
    }

    private static function normalizeUser(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'name' => (string) $row['name'],
            'email' => (string) $row['email'],
            'role' => (string) $row['role'],
            'is_active' => (bool) ((int) $row['is_active'] === 1),
            'approval_status' => (string) $row['approval_status'],
            'rejection_reason' => isset($row['rejection_reason']) ? (string) $row['rejection_reason'] : null,
            'created_at' => (string) $row['created_at'],
            'updated_at' => (string) $row['updated_at'],
            'last_login_at' => isset($row['last_login_at']) ? (string) $row['last_login_at'] : null,
            'approved_at' => isset($row['approved_at']) ? (string) $row['approved_at'] : null,
            'rejected_at' => isset($row['rejected_at']) ? (string) $row['rejected_at'] : null,
        ];
    }
}
