-- Backend mini-project database scripts.
-- Hibernate (ddl-auto=update) creates these tables automatically; this script
-- documents the schema and can be used to set up / verify MySQL manually.

CREATE DATABASE IF NOT EXISTS studentdb;
CREATE DATABASE IF NOT EXISTS coursedb;
CREATE DATABASE IF NOT EXISTS marksdb;

USE studentdb;
CREATE TABLE IF NOT EXISTS students (
    student_id   BIGINT       NOT NULL AUTO_INCREMENT,
    student_name VARCHAR(255) NOT NULL,
    department   VARCHAR(255) NOT NULL,
    email        VARCHAR(255) NOT NULL,
    marks        DOUBLE       NOT NULL,
    PRIMARY KEY (student_id),
    UNIQUE KEY uk_students_email (email)
);

USE coursedb;
CREATE TABLE IF NOT EXISTS courses (
    course_id   BIGINT       NOT NULL AUTO_INCREMENT,
    course_name VARCHAR(255) NOT NULL,
    course_code VARCHAR(255) NOT NULL,
    department  VARCHAR(255) NOT NULL,
    credits     INT          NOT NULL,
    PRIMARY KEY (course_id),
    UNIQUE KEY uk_courses_course_code (course_code)
);

USE marksdb;
CREATE TABLE IF NOT EXISTS marks (
    marks_id   BIGINT NOT NULL AUTO_INCREMENT,
    student_id BIGINT NOT NULL,
    course_id  BIGINT NULL,
    score      DOUBLE NOT NULL,
    grade      VARCHAR(255) NULL,
    PRIMARY KEY (marks_id)
);
