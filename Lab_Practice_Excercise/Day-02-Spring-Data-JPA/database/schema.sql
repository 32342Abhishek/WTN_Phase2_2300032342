-- Day 02: studentdb schema (Hibernate ddl-auto=update also creates this table).
CREATE DATABASE IF NOT EXISTS studentdb;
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

INSERT INTO students (student_name, department, email, marks) VALUES
    ('Aarav Sharma', 'CSE', 'aarav@example.com', 88.5),
    ('Priya Nair',   'ECE', 'priya@example.com', 92.0),
    ('Rohan Verma',  'CSE', 'rohan@example.com', 74.0)
ON DUPLICATE KEY UPDATE student_name = VALUES(student_name);

-- Exercise 3: verify the records in MySQL
SELECT * FROM students;
SELECT * FROM students WHERE department = 'CSE';
SELECT * FROM students WHERE marks > 80;
