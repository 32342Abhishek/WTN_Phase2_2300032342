# Day 04 — Exception Handling and REST API Validation

Wipro TalentNext — Backend Hands-On Lab (Student Management System).

## Objectives
- Create domain-specific custom exceptions.
- Handle them centrally with `@ControllerAdvice` + `@ExceptionHandler`.
- Validate input with `@Valid` and Bean Validation annotations.

## Exercises covered
- [x] Exercise 1: `StudentNotFoundException`, `DuplicateStudentException`, `InvalidMarksException`
- [x] Exercise 2: `GlobalExceptionHandler` (`@RestControllerAdvice`) returning a consistent `ApiError` body
- [x] Exercise 3: Validation — name non-empty (`@NotBlank`), valid email (`@Email`), marks 0–100 (`@DecimalMin/@DecimalMax`), enforced with `@Valid`

## Prerequisites
- JDK 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)
- MySQL 8 running locally (tests use H2)

## How to run
```bash
export DB_USERNAME=root
export DB_PASSWORD=your_mysql_password
cd Day-04-Exception-Handling
mvn spring-boot:run
# Tests use H2:
mvn test
```

## Endpoints and sample requests
### Happy path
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
### 404 — StudentNotFoundException
```bash
curl -X GET http://localhost:8080/students/9999
```
Expected response:
```json
{
  "timestamp": "2026-12-27T10:15:30", "status": 404, "error": "Not Found",
  "message": "Student not found with id: 9999", "path": "/students/9999", "fieldErrors": {}
}
```
### 409 — DuplicateStudentException (send the POST above twice)
```bash
curl -X POST http://localhost:8080/students \
  -H "Content-Type: application/json" \
  -d '{"studentName":"Aarav Sharma","department":"CSE","email":"aarav@example.com","marks":88.5}'
```
### 400 — validation (@Valid): empty name, bad email, marks > 100
```bash
curl -X POST http://localhost:8080/students \
  -H "Content-Type: application/json" \
  -d '{"studentName":"","department":"CSE","email":"not-an-email","marks":150}'
```
Expected response:
```json
{
  "status": 400, "error": "Bad Request", "message": "Validation failed",
  "fieldErrors": { "studentName": "Student name cannot be empty",
                   "email": "Email must be valid",
                   "marks": "Marks must be between 0 and 100" }
}
```
```bash
curl -X GET http://localhost:8080/students
```
```bash
curl -X PUT http://localhost:8080/students/1 \
  -H "Content-Type: application/json" \
  -d '{"studentName":"Aarav Sharma","department":"CSE","email":"aarav@example.com","marks":88.5}'
```
```bash
curl -X DELETE http://localhost:8080/students/1
```

Responses shown are the *expected* shape from the code — run the requests
yourself (Postman or curl) and compare. IDs and timestamps will differ.

## Screenshots
See `screenshots/README.md` for exactly what to capture after a successful run.

## Status-code mapping
| Exception | HTTP |
|---|---|
| StudentNotFoundException | 404 |
| DuplicateStudentException | 409 |
| InvalidMarksException / validation failure | 400 |
| anything else | 500 |
