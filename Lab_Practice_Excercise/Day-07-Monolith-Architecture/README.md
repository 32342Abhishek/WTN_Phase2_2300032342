# Day 07 — Introduction to Microservices (Monolith First)

Wipro TalentNext — Backend Hands-On Lab (Student Management System).

## Objectives
- Build one monolithic app containing Student, Course, Marks and Department modules.
- Identify dependencies between the modules.
- Draw the monolith architecture and compare it with microservices.

## Exercises covered
- [x] Exercise 1: Monolith with Student / Course / Marks / Department modules (own controller+service+repository each)
- [x] Exercise 2: Module dependencies documented in `docs/architecture.md`
- [x] Exercise 3: Architecture diagram (Mermaid) in `docs/architecture.md`
- [x] Exercise 4: Monolith vs microservices comparison in `docs/architecture.md`

## Prerequisites
- JDK 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)
- MySQL 8 running locally (tests use H2)

## How to run
```bash
export DB_USERNAME=root
export DB_PASSWORD=your_mysql_password
cd Day-07-Monolith-Architecture
mvn spring-boot:run
# Tests use H2:
mvn test
```

## Endpoints and sample requests
One application, four modules (sample data is seeded on first run):
```bash
curl -X GET http://localhost:8080/students
```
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
curl -X GET http://localhost:8080/courses
```
```bash
curl -X POST http://localhost:8080/courses \
  -H "Content-Type: application/json" \
  -d '{"courseName":"Spring Boot","courseCode":"CS501","department":"CSE","credits":4}'
```
```bash
curl -X GET http://localhost:8080/marks
```
```bash
curl -X POST http://localhost:8080/marks \
  -H "Content-Type: application/json" \
  -d '{"studentId":1,"courseId":1,"score":88.5}'
```
Expected response:
```json
{
  "marksId": 2, "studentId": 1, "courseId": 1, "score": 88.5, "grade": "B"
}
```
```bash
curl -X GET http://localhost:8080/departments
```
```bash
curl -X POST http://localhost:8080/departments \
  -H "Content-Type: application/json" \
  -d '{"departmentName":"IT","headOfDepartment":"Dr. Iyer"}'
```

Responses shown are the *expected* shape from the code — run the requests
yourself (Postman or curl) and compare. IDs and timestamps will differ.

## Screenshots
See `screenshots/README.md` for exactly what to capture after a successful run.

## Package layout
```
com.wtn.day07
├── student/     (controller, service, repository, model, exception)
├── course/
├── marks/
└── department/
```
These module boundaries become the service boundaries on Day 08.
