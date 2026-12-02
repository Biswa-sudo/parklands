-- ParkLands CRM user registration approval migration
-- Run manually in Hostinger phpMyAdmin after selecting u726398334_parklands.
-- This migration adds columns only and does not recreate or delete users.

ALTER TABLE users
    ADD COLUMN approval_status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'approved' AFTER is_active,
    ADD COLUMN rejection_reason VARCHAR(500) NULL AFTER approval_status,
    ADD COLUMN approved_by BIGINT UNSIGNED NULL AFTER rejection_reason,
    ADD COLUMN approved_at DATETIME NULL AFTER approved_by,
    ADD COLUMN rejected_by BIGINT UNSIGNED NULL AFTER approved_at,
    ADD COLUMN rejected_at DATETIME NULL AFTER rejected_by;

ALTER TABLE users
    ADD KEY idx_users_approval_status (approval_status),
    ADD CONSTRAINT fk_users_approved_by FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_users_rejected_by FOREIGN KEY (rejected_by) REFERENCES users(id) ON DELETE SET NULL;

-- Existing users remain approved. Owner accounts are explicitly approved.
UPDATE users
SET approval_status = 'approved',
    approved_at = COALESCE(approved_at, last_login_at, updated_at, created_at)
WHERE approval_status = 'approved';

UPDATE users
SET approval_status = 'approved',
    approved_at = COALESCE(approved_at, last_login_at, updated_at, created_at)
WHERE role = 'owner';

-- Keep is_active independent; inactive users remain inactive even if approved.
