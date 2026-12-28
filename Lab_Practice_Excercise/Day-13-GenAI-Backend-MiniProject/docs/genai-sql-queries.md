# Exercise 3 — GenAI-generated SQL queries (verified against the schema)

Prompt used: *"Write MySQL queries for tables students(student_id,
student_name, department, email, marks), courses(course_id, course_name,
course_code, department, credits) and marks(marks_id, student_id, course_id,
score, grade): list CSE students by marks, department-wise average, top 5
students, students without marks, grade distribution."*

Each query below was checked column-by-column against
`database/schema.sql` in this folder (table and column names match the JPA
entities). Run them in MySQL after seeding data through the APIs and
confirm the results make sense — that is the verification step.

```sql
USE studentdb;

-- 1. CSE students ordered by marks (highest first)
SELECT student_id, student_name, email, marks
FROM students
WHERE department = 'CSE'
ORDER BY marks DESC;

-- 2. Department-wise student count and average marks
SELECT department, COUNT(*) AS student_count, ROUND(AVG(marks), 2) AS average_marks
FROM students
GROUP BY department
ORDER BY average_marks DESC;

-- 3. Top 5 students overall
SELECT student_name, department, marks
FROM students
ORDER BY marks DESC
LIMIT 5;

-- 4. Students scoring above the overall average (subquery)
SELECT student_name, marks
FROM students
WHERE marks > (SELECT AVG(marks) FROM students);

USE marksdb;

-- 5. Grade distribution
SELECT grade, COUNT(*) AS records
FROM marks
GROUP BY grade
ORDER BY records DESC;

-- 6. Pending marks records created by the Kafka consumer
SELECT * FROM marks WHERE grade = 'PENDING';
```

Note: `students` and `marks` live in different databases (`studentdb`,
`marksdb`) because each microservice owns its schema, so there is no SQL
join between them — that correlation happens through APIs/events instead.
