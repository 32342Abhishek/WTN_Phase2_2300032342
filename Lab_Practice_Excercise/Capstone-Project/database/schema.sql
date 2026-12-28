-- Student Management System - MySQL schema (one database per microservice)
-- Run: mysql -u root -p < schema.sql   (then seed-data.sql)
-- Note: Hibernate also creates/updates these tables on service start
-- (spring.jpa.hibernate.ddl-auto=update); this script is the explicit,
-- reviewable database design for submission and manual setup.

CREATE DATABASE IF NOT EXISTS studentdb;
CREATE DATABASE IF NOT EXISTS coursedb;
CREATE DATABASE IF NOT EXISTS marksdb;

-- student-service -------------------------------------------------------
USE studentdb;
CREATE TABLE IF NOT EXISTS students (
    student_id  BIGINT       NOT NULL AUTO_INCREMENT,
    student_name VARCHAR(100) NOT NULL,
    department  VARCHAR(60)  NOT NULL,
    email       VARCHAR(120) NOT NULL,
    marks       DOUBLE       NOT NULL DEFAULT 0,
    course_id   BIGINT       NULL,
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (student_id),
    UNIQUE KEY uk_students_email (email)
);
CREATE TABLE IF NOT EXISTS app_users (
    id       BIGINT       NOT NULL AUTO_INCREMENT,
    username VARCHAR(60)  NOT NULL,
    password VARCHAR(255) NOT NULL,  -- BCrypt hash only, never plain text
    email    VARCHAR(120) NOT NULL,
    role     VARCHAR(20)  NOT NULL,  -- ADMIN / FACULTY / STUDENT
    PRIMARY KEY (id),
    UNIQUE KEY uk_app_users_username (username)
);

-- course-service --------------------------------------------------------
USE coursedb;
CREATE TABLE IF NOT EXISTS courses (
    course_id      BIGINT       NOT NULL AUTO_INCREMENT,
    course_code    VARCHAR(20)  NOT NULL,
    course_name    VARCHAR(120) NOT NULL,
    department     VARCHAR(60)  NOT NULL,
    credits        INT          NOT NULL,
    duration_weeks INT          NOT NULL,
    description    VARCHAR(500) NULL,
    PRIMARY KEY (course_id),
    UNIQUE KEY uk_courses_course_code (course_code)
);

-- marks-service ---------------------------------------------------------
USE marksdb;
CREATE TABLE IF NOT EXISTS marks (
    marks_id       BIGINT       NOT NULL AUTO_INCREMENT,
    student_id     BIGINT       NOT NULL,
    course_id      BIGINT       NULL,
    subject        VARCHAR(100) NOT NULL,
    marks_obtained DOUBLE       NOT NULL DEFAULT 0,
    max_marks      DOUBLE       NOT NULL DEFAULT 100,
    grade          VARCHAR(20)  NULL,
    PRIMARY KEY (marks_id),
    KEY idx_marks_student_id (student_id)
);
CREATE TABLE IF NOT EXISTS student_event_logs (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    event_type  VARCHAR(50)  NOT NULL,
    student_id  BIGINT       NULL,
    message     VARCHAR(1000) NULL,
    received_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
);
