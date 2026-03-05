-- ============================================================
-- Dating App Database Schema (MySQL)
-- ============================================================
-- Run: mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS dating_app;
USE dating_app;

-- Drop tables in reverse dependency order
DROP TABLE IF EXISTS date_suggestions;
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS matches;
DROP TABLE IF EXISTS likes;
DROP TABLE IF EXISTS user_prompt_answers;
DROP TABLE IF EXISTS prompts;
DROP TABLE IF EXISTS users;

-- ============================================================
-- USERS TABLE
-- ============================================================
CREATE TABLE users (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    name              VARCHAR(100)   NOT NULL,
    email             VARCHAR(255)   NOT NULL UNIQUE,
    password          VARCHAR(255)   NOT NULL,
    gender            ENUM('male', 'female', 'other') NOT NULL,
    gender_preference ENUM('male', 'female', 'other', 'any') NOT NULL,
    location_city     VARCHAR(100),
    latitude          DECIMAL(10, 8),
    longitude         DECIMAL(11, 8),
    favorite_food     VARCHAR(255),
    ideal_first_date  VARCHAR(255),
    favorite_activity VARCHAR(255),
    bio               VARCHAR(500),
    profile_image     TEXT, -- Main profile picture
    photo_urls        TEXT, -- JSON array of image URLs
    is_dummy          BOOLEAN DEFAULT FALSE,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_gender (gender),
    INDEX idx_preference (gender_preference),
    INDEX idx_location (latitude, longitude),
    INDEX idx_is_dummy (is_dummy)
);

-- ============================================================
-- PROMPTS TABLE (Hinge-style conversation starters)
-- ============================================================
CREATE TABLE prompts (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    question VARCHAR(255) NOT NULL
);

-- ============================================================
-- USER PROMPT ANSWERS TABLE
-- Each user answers 3 prompts
-- ============================================================
CREATE TABLE user_prompt_answers (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT NOT NULL,
    prompt_id  INT NOT NULL,
    answer     VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)   REFERENCES users(id)   ON DELETE CASCADE,
    FOREIGN KEY (prompt_id) REFERENCES prompts(id) ON DELETE CASCADE,
    UNIQUE (user_id, prompt_id)
);

-- ============================================================
-- LIKES TABLE (tracks who liked whom)
-- A match is created when BOTH users like each other
-- ============================================================
CREATE TABLE likes (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    from_user_id     INT NOT NULL,
    to_user_id       INT NOT NULL,
    prompt_answer_id INT DEFAULT NULL, -- ID from user_prompt_answers
    comment          VARCHAR(255) DEFAULT NULL,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (to_user_id)   REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (prompt_answer_id) REFERENCES user_prompt_answers(id) ON DELETE SET NULL,
    UNIQUE (from_user_id, to_user_id),
    CHECK (from_user_id != to_user_id)
);

-- ============================================================
-- MATCHES TABLE (created when two users mutually like each other)
-- ============================================================
CREATE TABLE matches (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user1_id   INT NOT NULL,
    user2_id   INT NOT NULL,
    matched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user1_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (user2_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE (user1_id, user2_id),
    CHECK (user1_id != user2_id)
);

-- ============================================================
-- DATE SUGGESTIONS TABLE
-- Stores personalized AI date ideas for each match
-- ============================================================
CREATE TABLE date_suggestions (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    match_id   INT NOT NULL,
    place_name VARCHAR(255) NOT NULL,
    place_type ENUM('restaurant', 'activity') NOT NULL,
    rating     DECIMAL(2, 1),
    address    VARCHAR(500),
    image_url  TEXT,
    reason     TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE
);

-- ============================================================
-- MESSAGES TABLE (only matched users can message each other)
-- ============================================================
CREATE TABLE messages (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    sender_id   INT NOT NULL,
    receiver_id INT NOT NULL,
    message     TEXT NOT NULL,
    sent_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (sender_id)   REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
    CHECK (sender_id != receiver_id),

    INDEX idx_conversation (sender_id, receiver_id, sent_at)
);
