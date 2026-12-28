# Database

One MySQL database per microservice: `studentdb` (students, app_users),
`coursedb` (courses), `marksdb` (marks, student_event_logs).

Setup: `mysql -u root -p < schema.sql` then `mysql -u root -p < seed-data.sql`.
Hibernate `ddl-auto=update` also creates tables automatically on first run.
Demo login users are seeded by student-service (BCrypt), not by SQL.
