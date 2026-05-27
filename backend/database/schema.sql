CREATE DATABASE IF NOT EXISTS visitor_db;
USE visitor_db;

-- Roles Table
CREATE TABLE IF NOT EXISTS roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE SET NULL
);

-- Visitors Table
CREATE TABLE IF NOT EXISTS visitors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150),
    phone VARCHAR(20) NOT NULL,
    id_proof_type VARCHAR(50),
    id_proof_number VARCHAR(100),
    photo_url VARCHAR(255),
    id_proof_url VARCHAR(255),
    qr_code_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Visitor Logs Table (Check-in/Check-out)
CREATE TABLE IF NOT EXISTS visitor_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    visitor_id INT NOT NULL,
    host_name VARCHAR(150) NOT NULL,
    purpose VARCHAR(255) NOT NULL,
    check_in TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    check_out TIMESTAMP NULL,
    status ENUM('Inside', 'Checked Out') DEFAULT 'Inside',
    FOREIGN KEY (visitor_id) REFERENCES visitors(id) ON DELETE CASCADE
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert Roles
INSERT IGNORE INTO roles (name) VALUES ('Admin'), ('Receptionist'), ('Security');

-- Sample Admin User (password: admin123)
-- In production, the password would be hashed.
INSERT IGNORE INTO users (username, email, password, role_id)
VALUES ('admin', 'admin@example.com', '$2b$12$LQv3c1yqBWVHxkd0LqCF6u5yZzS2nZ2f2yZ2f2yZ2f2yZ2f2yZ2f2', 1);

USE visitor_db;
INSERT IGNORE INTO roles (id, name) VALUES (1, 'Admin');
INSERT IGNORE INTO users (username, email, password, role_id)
VALUES ('admin', 'admin@example.com', 'admin123', 1);

USE visitor_db;

-- 1. Ensure the Admin role exists with ID 1
DELETE FROM roles WHERE id = 1;
INSERT INTO roles (id, name) VALUES (1, 'Admin');

-- 2. Delete existing admin to avoid conflicts
DELETE FROM users WHERE username = 'admin';

-- 3. Insert the admin user with plain text password 'admin123'
INSERT INTO users (username, email, password, role_id)
VALUES ('admin', 'admin@example.com', 'admin123', 1);