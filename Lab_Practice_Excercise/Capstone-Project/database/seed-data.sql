-- Sample data. Run after schema.sql: mysql -u root -p < seed-data.sql
-- Demo LOGIN users (admin/faculty/student) are NOT inserted here because
-- passwords must be BCrypt hashes; student-service seeds them on first
-- start (see DataSeeder and the project README).

USE coursedb;
INSERT INTO courses (course_code, course_name, department, credits, duration_weeks, description) VALUES
    ('CS101', 'Java Programming', 'CSE', 4, 12, 'Core Java and OOP'),
    ('CS102', 'Spring Boot Microservices', 'CSE', 4, 10, 'Spring Boot, Eureka, Gateway, Kafka'),
    ('EC101', 'Digital Electronics', 'ECE', 3, 12, 'Logic design fundamentals')
ON DUPLICATE KEY UPDATE course_name = VALUES(course_name);

USE studentdb;
INSERT INTO students (student_name, department, email, marks, course_id) VALUES
    ('Asha Verma', 'CSE', 'asha.verma@example.com', 88.5, 1),
    ('Ravi Kumar', 'CSE', 'ravi.kumar@example.com', 76.0, 2),
    ('Meera Nair', 'ECE', 'meera.nair@example.com', 91.0, 3)
ON DUPLICATE KEY UPDATE student_name = VALUES(student_name);

USE marksdb;
INSERT INTO marks (student_id, course_id, subject, marks_obtained, max_marks, grade) VALUES
    (1, 1, 'Java Programming', 88.5, 100, 'A'),
    (2, 2, 'Spring Boot Microservices', 76.0, 100, 'B'),
    (3, 3, 'Digital Electronics', 91.0, 100, 'A+');
