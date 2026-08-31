CREATE DATABASE IF NOT EXISTS habitverse
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE habitverse;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  avatar VARCHAR(500),
  avatar_url VARCHAR(500),
  bio TEXT,
  level INT NOT NULL DEFAULT 1,
  total_xp INT NOT NULL DEFAULT 0,
  created_at DATETIME,
  updated_at DATETIME
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS habits (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  title VARCHAR(150),
  description TEXT,
  category VARCHAR(50) NOT NULL DEFAULT 'General',
  frequency VARCHAR(50) NOT NULL DEFAULT 'daily',
  target INT NOT NULL DEFAULT 1,
  start_date DATE NOT NULL,
  reminder_time VARCHAR(10),
  priority VARCHAR(20) NOT NULL DEFAULT 'Medium',
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  color VARCHAR(20) NOT NULL DEFAULT '#3B82F6',
  icon VARCHAR(50) NOT NULL DEFAULT 'CheckCircle2',
  created_at DATETIME,
  updated_at DATETIME,
  INDEX ix_habits_user_id (user_id),
  CONSTRAINT fk_habits_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS habit_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  habit_id INT NOT NULL,
  completed_date DATE NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT TRUE,
  completed_at DATETIME,
  created_at DATETIME,
  UNIQUE KEY uq_habit_record_date (habit_id, completed_date),
  INDEX ix_habit_records_habit_id (habit_id),
  INDEX ix_habit_records_completed_date (completed_date),
  CONSTRAINT fk_habit_records_habit FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS goals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  target DOUBLE NOT NULL DEFAULT 100,
  progress DOUBLE NOT NULL DEFAULT 0,
  unit VARCHAR(50) NOT NULL DEFAULT 'days',
  category VARCHAR(50) NOT NULL DEFAULT 'General',
  start_date DATE NOT NULL,
  end_date DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'in_progress',
  created_at DATETIME,
  updated_at DATETIME,
  INDEX ix_goals_user_id (user_id),
  CONSTRAINT fk_goals_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS achievements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  badge VARCHAR(50) NOT NULL,
  icon VARCHAR(50) NOT NULL DEFAULT 'Award',
  category VARCHAR(50) NOT NULL DEFAULT 'Streak',
  earned_at DATETIME NOT NULL,
  UNIQUE KEY uq_user_badge (user_id, badge),
  INDEX ix_achievements_user_id (user_id),
  CONSTRAINT fk_achievements_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  habit_id INT,
  message TEXT NOT NULL,
  scheduled_time VARCHAR(50),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  type VARCHAR(50) NOT NULL DEFAULT 'reminder',
  created_at DATETIME,
  INDEX ix_notifications_user_id (user_id),
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_notifications_habit FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  theme VARCHAR(20) NOT NULL DEFAULT 'dark',
  notification_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  reminder_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  time_format VARCHAR(20) NOT NULL DEFAULT '12h',
  date_format VARCHAR(30) NOT NULL DEFAULT 'YYYY-MM-DD',
  created_at DATETIME,
  updated_at DATETIME,
  CONSTRAINT fk_user_settings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;