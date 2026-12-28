# Day 01 — Spring REST API Fundamentals

Wipro TalentNext — Backend Hands-On Lab (Student Management System).

## Objectives
- Understand REST architecture and HTTP methods (GET/POST/PUT/DELETE).
- Build a Spring Boot Student Management REST API with an in-memory store.
- Test every endpoint with Postman (or curl).

## Exercises covered
- [x] Exercise 1: Spring Boot project with `Student` (studentId, studentName, department, email, marks)
- [x] Exercise 1: `StudentController` with GET /students, GET /students/{id}, POST /students, PUT /students/{id}, DELETE /students/{id}
- [x] Exercise 2: Test all endpoints using Postman (requests listed below)

## Prerequisites
- JDK 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)

## How to run
```bash
cd Day-01-Spring-REST
mvn spring-boot:run
# in a second terminal:
mvn test
```

## Endpoints and sample requests
### GET /students — list all
```bash
curl -X GET http://localhost:8080/students
```
Expected response:
```json
[
  {"studentId":1,"studentName":"Aarav Sharma","department":"CSE","email":"aarav@example.com","marks":88.5}
]
```
### GET /students/{id}
```bash
curl -X GET http://localhost:8080/students/1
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
### POST /students — create (201)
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
### PUT /students/{id} — update
```bash
curl -X PUT http://localhost:8080/students/1 \
  -H "Content-Type: application/json" \
  -d '{"studentName":"Aarav Sharma","department":"CSE","email":"aarav@example.com","marks":91.0}'
```
### DELETE /students/{id} — delete (204, empty body)
```bash
curl -X DELETE http://localhost:8080/students/1
```

In Postman, create one request per endpoint above, save them in a `Day-01-Spring-REST` collection, and send each one. A missing id returns `404`; an empty name or marks outside 0–100 returns `400`.

Responses shown are the *expected* shape from the code — run the requests
yourself (Postman or curl) and compare. IDs and timestamps will differ.

## Screenshots
See `screenshots/README.md` for exactly what to capture after a successful run.

## Notes
Data is stored in memory and resets on restart; three sample students are seeded. Persistence arrives on Day 02.
