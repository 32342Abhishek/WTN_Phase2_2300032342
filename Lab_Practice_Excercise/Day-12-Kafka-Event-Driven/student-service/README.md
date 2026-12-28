# Student Service

Wipro TalentNext — Backend Hands-On Lab (Student Management System).

## Objectives
- Standalone Spring Boot service listening on port 8081.

## Exercises covered
- [x] REST CRUD endpoints under `/students`
- [x] Own database schema configuration in `application.properties`

## Prerequisites
- JDK 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)

## How to run
```bash
mvn spring-boot:run
# tests (H2, no MySQL/Eureka needed):
mvn test
```

## Endpoints and sample requests
```bash
curl -X GET http://localhost:8081/students
```
```bash
curl -X POST http://localhost:8081/students \
  -H "Content-Type: application/json" \
  -d '{"studentName":"Aarav Sharma","department":"CSE","email":"aarav@example.com","marks":88.5}'
```
```bash
curl -X GET http://localhost:8081/students/1
```
```bash
curl -X PUT http://localhost:8081/students/1 \
  -H "Content-Type: application/json" \
  -d '{"studentName":"Aarav Sharma","department":"CSE","email":"aarav@example.com","marks":88.5}'
```
```bash
curl -X DELETE http://localhost:8081/students/1
```

Responses shown are the *expected* shape from the code — run the requests
yourself (Postman or curl) and compare. IDs and timestamps will differ.

## Screenshots
See `screenshots/README.md` for exactly what to capture after a successful run.
