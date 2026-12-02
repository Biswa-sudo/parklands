<?php

declare(strict_types=1);

final class AuthMiddleware
{
    public static function requireAuth(): void
    {
        SessionManager::initialize();

        if (empty($_SESSION['user']['id'])) {
            Response::error('Authentication required.', 401, [], 'authentication_required');
        }

        $database = new Database();
        $pdo = $database->getConnection();

        try {
            $stmt = $pdo->prepare('SELECT id, role, is_active, approval_status, rejection_reason FROM users WHERE id = :id LIMIT 1');
            $stmt->execute([':id' => (int) $_SESSION['user']['id']]);
            $user = $stmt->fetch();
        } catch (PDOException $exception) {
            if (($exception->errorInfo[1] ?? null) === 1054) {
                return;
            }
            Response::error('Authentication could not be verified.', 500, [], 'authentication_error');
        }

        if ($user === false) {
            SessionManager::destroy();
            Response::error('Authentication required.', 401, [], 'authentication_required');
        }

        $approvalStatus = strtolower((string) ($user['approval_status'] ?? 'approved'));
        $isActive = (int) ($user['is_active'] ?? 0) === 1;

        if (!$isActive) {
            SessionManager::destroy();
            Response::error('This account is inactive.', 403, [], 'account_inactive');
        }

        if ($approvalStatus === 'pending') {
            SessionManager::destroy();
            Response::error('This account is awaiting administrator approval.', 403, [], 'account_pending');
        }

        if ($approvalStatus === 'rejected') {
            SessionManager::destroy();
            Response::error('This account registration was not approved.', 403, [], 'account_rejected');
        }

        $_SESSION['user']['role'] = (string) $user['role'];
        $_SESSION['user']['is_active'] = $isActive;
    }

    public static function requireRole(string ...$roles): void
    {
        self::requireAuth();

        $allowedRoles = array_map(static fn (string $role): string => strtolower($role), $roles);
        $userRole = strtolower((string) ($_SESSION['user']['role'] ?? ''));

        if (!in_array($userRole, $allowedRoles, true)) {
            Response::error('Forbidden.', 403);
        }
    }
}
