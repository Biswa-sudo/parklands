<?php

declare(strict_types=1);

final class AuthController
{
    public static function login(): void
    {
        $input = json_decode((string) file_get_contents('php://input'), true);
        $input = is_array($input) ? $input : [];

        $email = strtolower(trim((string) ($input['email'] ?? '')));
        $password = (string) ($input['password'] ?? '');

        if ($email === '' || $password === '') {
            Response::error('Validation failed.', 422, ['email' => ['Email is required.'], 'password' => ['Password is required.']]);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            Response::error('Validation failed.', 422, ['email' => ['A valid email is required.']]);
        }

        if (strlen($email) > 254 || strlen($password) < 8 || strlen($password) > 256) {
            Response::error('Invalid email or password.', 401);
        }

        $identifier = $email;
        $ipAddress = (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
        if (RateLimiter::isBlocked($identifier, $ipAddress)) {
            Response::error('Too many login attempts. Please try again later.', 429);
        }

        $database = new Database();
        $pdo = $database->getConnection();
        $stmt = $pdo->prepare('SELECT id, name, email, password_hash, role, is_active, approval_status, rejection_reason FROM users WHERE email = :email LIMIT 1');
        $stmt->execute([':email' => $email]);
        $user = $stmt->fetch();

        $isValidLogin = $user !== false && password_verify($password, (string) ($user['password_hash'] ?? ''));
        if (!$isValidLogin) {
            RateLimiter::recordFailure($identifier, $ipAddress);
            Response::error('Invalid email or password.', 401, [], 'invalid_credentials');
        }

        $approvalStatus = strtolower((string) ($user['approval_status'] ?? 'approved'));
        if ($approvalStatus === 'pending') {
            Response::error('This account is awaiting administrator approval.', 403, [], 'account_pending');
        }
        if ($approvalStatus === 'rejected') {
            Response::error('This account registration was not approved.', 403, ['rejection_reason' => [trim((string) ($user['rejection_reason'] ?? ''))]], 'account_rejected');
        }
        if (!((int) ($user['is_active'] ?? 0) === 1)) {
            Response::error('This account is inactive.', 403, [], 'account_inactive');
        }

        RateLimiter::clearFailures($identifier);
        SessionManager::regenerate();

        $_SESSION['user'] = [
            'id' => (int) $user['id'],
            'name' => (string) $user['name'],
            'email' => (string) $user['email'],
            'role' => (string) $user['role'],
            'is_active' => (bool) $user['is_active'],
        ];

        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

        $updateStmt = $pdo->prepare('UPDATE users SET last_login_at = NOW() WHERE id = :id');
        $updateStmt->execute([':id' => (int) $user['id']]);

        Response::success([
            'user' => self::sanitizeUser($user),
            'csrf_token' => $_SESSION['csrf_token'],
        ], 'Logged in successfully.');
    }

    public static function me(): void
    {
        AuthMiddleware::requireAuth();

        $database = new Database();
        $pdo = $database->getConnection();
        $userId = (int) ($_SESSION['user']['id'] ?? 0);

        $stmt = $pdo->prepare('SELECT id, name, email, role, is_active, approval_status, rejection_reason FROM users WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $userId]);
        $user = $stmt->fetch();

        if ($user === false || !((int) ($user['is_active'] ?? 0) === 1)) {
            Response::error('Authentication required.', 401);
        }

        $approvalStatus = strtolower((string) ($user['approval_status'] ?? 'approved'));
        if ($approvalStatus === 'pending') {
            Response::error('This account is awaiting administrator approval.', 403, [], 'account_pending');
        }
        if ($approvalStatus === 'rejected') {
            Response::error('This account registration was not approved.', 403, ['rejection_reason' => [trim((string) ($user['rejection_reason'] ?? ''))]], 'account_rejected');
        }
        if (!((int) ($user['is_active'] ?? 0) === 1)) {
            Response::error('This account is inactive.', 403, [], 'account_inactive');
        }

        Response::success([
            'user' => self::sanitizeUser($user),
        ], 'Current user loaded successfully.');
    }

    public static function logout(): void
    {
        AuthMiddleware::requireAuth();
        SessionManager::destroy();
        Response::success([], 'Logged out successfully.');
    }

    public static function csrf(): void
    {
        AuthMiddleware::requireAuth();
        SessionManager::initialize();
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

        Response::success([
            'csrf_token' => $_SESSION['csrf_token'],
        ], 'CSRF token ready.');
    }

    public static function register(): void
    {
        $input = json_decode((string) file_get_contents('php://input'), true);
        $input = is_array($input) ? $input : [];

        $name = trim((string) ($input['name'] ?? ''));
        $email = strtolower(trim((string) ($input['email'] ?? '')));
        $password = (string) ($input['password'] ?? '');

        $errors = [];
        if ($name === '' || strlen($name) > 120) {
            $errors['name'] = ['Name is required and must be 120 characters or fewer.'];
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254) {
            $errors['email'] = ['A valid email is required.'];
        }
        if (strlen($password) < 8 || strlen($password) > 256) {
            $errors['password'] = ['Password must be between 8 and 256 characters.'];
        }
        if ($errors !== []) {
            Response::error('Validation failed.', 422, $errors);
        }

        $database = new Database();
        $pdo = $database->getConnection();

        $existingStmt = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
        $existingStmt->execute([':email' => $email]);
        if ($existingStmt->fetch() !== false) {
            Response::error('An account with this email already exists.', 409, [
                'email' => ['This email is already registered.'],
            ]);
        }

        $passwordHash = password_hash($password, PASSWORD_DEFAULT);
        $insertStmt = $pdo->prepare(
            'INSERT INTO users (name, email, password_hash, role, is_active, approval_status, created_at, updated_at) VALUES (:name, :email, :password_hash, :role, 1, :approval_status, NOW(), NOW())',
        );
        $insertStmt->execute([
            ':name' => $name,
            ':email' => $email,
            ':password_hash' => $passwordHash,
            ':role' => 'telecaller',
            ':approval_status' => 'pending',
        ]);

        $userId = (int) $pdo->lastInsertId();

        Response::success([
            'registration' => [
                'id' => $userId,
                'name' => $name,
                'email' => $email,
                'role' => 'telecaller',
                'is_active' => true,
                'approval_status' => 'pending',
            ],
        ], 'Account created successfully. Awaiting administrator approval.', 201);
    }

    private static function sanitizeUser(array $user): array
    {
        return [
            'id' => (int) ($user['id'] ?? 0),
            'name' => (string) ($user['name'] ?? ''),
            'email' => (string) ($user['email'] ?? ''),
            'role' => (string) ($user['role'] ?? 'telecaller'),
            'is_active' => (bool) (($user['is_active'] ?? 1) === 1),
            'approval_status' => (string) ($user['approval_status'] ?? 'approved'),
            'rejection_reason' => isset($user['rejection_reason']) && trim((string) $user['rejection_reason']) !== ''
                ? (string) $user['rejection_reason']
                : null,
        ];
    }
}
