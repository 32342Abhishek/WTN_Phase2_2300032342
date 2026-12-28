# Day 10 — Spring Cloud Gateway

Wipro TalentNext — Backend Hands-On Lab (Student Management System).

## Objectives
- Create an API Gateway application.
- Route `/api/students/**`, `/api/courses/**`, `/api/marks/**` to services via Eureka discovery.
- Compare direct service access with gateway access.

## Exercises covered
- [x] Exercise 1: `api-gateway` application on port 8080
- [x] Exercise 2: Routes `/api/students/**` → Student, `/api/courses/**` → Course, `/api/marks/**` → Marks (`lb://` URIs + StripPrefix)
- [x] Exercise 3: All sample requests sent through the Gateway
- [x] Exercise 4: Discovery-based routing verified via `/actuator/gateway/routes`
- [x] Exercise 5: Comparison in `docs/gateway-vs-direct.md`

## Prerequisites
- JDK 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)
- MySQL 8 running locally (tests use H2)
- Five terminals

## How to run
```bash
export DB_USERNAME=root
export DB_PASSWORD=your_mysql_password
# Terminal 1
cd Day-10-Spring-Cloud-Gateway/eureka-server && mvn spring-boot:run
# Terminals 2-4: student-service, course-service, marks-service (same pattern)
# Terminal 5
cd Day-10-Spring-Cloud-Gateway/api-gateway && mvn spring-boot:run
```

## Endpoints and sample requests
Start order: Eureka → three services → gateway. Then send **all** requests through the gateway on port 8080 (Exercise 3):
```bash
curl -X POST http://localhost:8080/api/students \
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
curl -X GET http://localhost:8080/api/students
```
```bash
curl -X POST http://localhost:8080/api/courses \
  -H "Content-Type: application/json" \
  -d '{"courseName":"Spring Boot","courseCode":"CS501","department":"CSE","credits":4}'
```
```bash
curl -X GET http://localhost:8080/api/courses
```
```bash
curl -X POST http://localhost:8080/api/marks \
  -H "Content-Type: application/json" \
  -d '{"studentId":1,"courseId":1,"score":88.5}'
```
```bash
curl -X GET http://localhost:8080/api/marks
```
### Discovery-based routing check (Exercise 4)
```bash
curl http://localhost:8080/actuator/gateway/routes
# Compare with direct access:
curl http://localhost:8081/students
```

Responses shown are the *expected* shape from the code — run the requests
yourself (Postman or curl) and compare. IDs and timestamps will differ.

## Screenshots
See `screenshots/README.md` for exactly what to capture after a successful run.

Routes are declared in `api-gateway/src/main/resources/application.properties`; the discovery locator is also enabled, so `/student-service/students` style paths work too.
