# Day 02 — Spring Data JPA and Database Connectivity

Wipro TalentNext — Backend Hands-On Lab (Student Management System).

## Objectives
- Connect Spring Boot to MySQL (`studentdb`).
- Map a `Student` entity and use `JpaRepository` CRUD methods.
- Add derived custom finders and verify rows in MySQL.

## Exercises covered
- [x] Exercise 1: MySQL database `studentdb` + `application.properties`
- [x] Exercise 1: `Student` entity and `StudentRepository extends JpaRepository`
- [x] Exercise 1: `save()`, `findAll()`, `findById()`, `deleteById()` via the service layer
- [x] Exercise 2: `findByDepartment()`, `findByStudentName()`, `findByMarksGreaterThan()`
- [x] Exercise 3: Verify records in MySQL (`database/schema.sql` + SELECT queries below)

## Prerequisites
- JDK 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)
- MySQL 8 running locally (for `spring-boot:run`; tests use H2)

## How to run
```bash
# 1. Start MySQL and (optionally) run database/schema.sql
# 2. Set your MySQL password via environment variable (never commit it):
export DB_USERNAME=root
export DB_PASSWORD=your_mysql_password
cd Day-02-Spring-Data-JPA
mvn spring-boot:run
# Tests run on H2 and need no MySQL:
mvn test
```

## Endpoints and sample requests
### CRUD (same contract as Day 01, now persisted in MySQL)
```bash
curl -X POST http://localhost:8080/students \
  -H "Content-Type: application/json" \
  -d '{"studentName":"Aarav Sharma","department":"CSE","email":"aarav@example.com","marks":88.5}'
```
Expected response:
```json
{
  "studentId": 1,
  "studentName": "Aarav Sharma",
  "department": "CSE",
  "email": "aarav@example.com",
  "marks": 88.5
}
```
```bash
curl -X GET http://localhost:8080/students
```
```bash
curl -X GET http://localhost:8080/students/1
```
```bash
curl -X PUT http://localhost:8080/students/1 \
  -H "Content-Type: application/json" \
  -d '{"studentName":"Aarav Sharma","department":"CSE","email":"aarav@example.com","marks":88.5}'
```
```bash
curl -X DELETE http://localhost:8080/students/1
```
### Custom repository finders
```bash
curl -X GET http://localhost:8080/students/department/CSE
```
```bash
curl -X GET http://localhost:8080/students/name/Aarav%20Sharma
```
```bash
curl -X GET http://localhost:8080/students/marks-above/80
```

### Verify in MySQL (Exercise 3)
```sql
USE studentdb;
SELECT * FROM students;
```

Responses shown are the *expected* shape from the code — run the requests
yourself (Postman or curl) and compare. IDs and timestamps will differ.

## Screenshots
See `screenshots/README.md` for exactly what to capture after a successful run.

## Configuration
`application.properties` points at `jdbc:mysql://localhost:3306/studentdb` (`createDatabaseIfNotExist=true`) and reads credentials from `DB_USERNAME` / `DB_PASSWORD`. The `test` profile (`application-test.properties`) swaps in H2 so `mvn test` works anywhere.
