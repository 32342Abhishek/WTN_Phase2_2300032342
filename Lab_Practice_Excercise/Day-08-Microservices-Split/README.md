# Day 08 — Convert Monolith into Microservices

Wipro TalentNext — Backend Hands-On Lab (Student Management System).

## Objectives
- Split the Day 07 monolith into three independent Spring Boot applications.
- Give each service its own controller, service layer and database schema.
- Run and test each service independently.

## Exercises covered
- [x] Exercise 1: Independent projects — `student-service`, `course-service`, `marks-service`
- [x] Exercise 2: Separate REST controllers and service classes per service
- [x] Exercise 3: Separate schemas — `studentdb` (8081), `coursedb` (8082), `marksdb` (8083)
- [x] Exercise 4: Test each service independently using Postman (requests below)

## Prerequisites
- JDK 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)
- MySQL 8 running locally (tests use H2)
- Three terminals (one per service)

## How to run
```bash
# Terminal 1
export DB_USERNAME=root
export DB_PASSWORD=your_mysql_password
cd Day-08-Microservices-Split/student-service && mvn spring-boot:run
# Terminal 2
cd Day-08-Microservices-Split/course-service && mvn spring-boot:run
# Terminal 3
cd Day-08-Microservices-Split/marks-service && mvn spring-boot:run
# Tests (H2) per service:  mvn test
```

## Endpoints and sample requests
Each service is tested independently (Exercise 4) — note the different ports:
### Student Service — 8081
```bash
curl -X POST http://localhost:8081/students \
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
curl -X GET http://localhost:8081/students
```
### Course Service — 8082
```bash
curl -X POST http://localhost:8082/courses \
  -H "Content-Type: application/json" \
  -d '{"courseName":"Spring Boot","courseCode":"CS501","department":"CSE","credits":4}'
```
Expected response:
```json
{
  "courseId": 1, "courseName": "Spring Boot", "courseCode": "CS501",
  "department": "CSE", "credits": 4
}
```
```bash
curl -X GET http://localhost:8082/courses
```
### Marks Service — 8083
```bash
curl -X POST http://localhost:8083/marks \
  -H "Content-Type: application/json" \
  -d '{"studentId":1,"courseId":1,"score":88.5}'
```
Expected response:
```json
{
  "marksId": 1, "studentId": 1, "courseId": 1, "score": 88.5, "grade": "B"
}
```
```bash
curl -X GET http://localhost:8083/marks
```

Responses shown are the *expected* shape from the code — run the requests
yourself (Postman or curl) and compare. IDs and timestamps will differ.

## Screenshots
See `screenshots/README.md` for exactly what to capture after a successful run.

## What changed from Day 07
| | Day 07 monolith | Day 08 |
|---|---|---|
| Processes | 1 (8080) | 3 (8081/8082/8083) |
| Databases | shared `studentdb` | `studentdb`, `coursedb`, `marksdb` |
| Cross-module calls | direct Java calls | none yet — HTTP via Feign arrives Day 09 |

Marks rows reference students/courses by id only; there are no cross-database foreign keys.
