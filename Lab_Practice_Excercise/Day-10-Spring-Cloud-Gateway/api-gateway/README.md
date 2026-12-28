# API Gateway (Spring Cloud Gateway)

Wipro TalentNext — Backend Hands-On Lab (Student Management System).

## Objectives
- Single entry point (port 8080) routing `/api/**` to services discovered via Eureka.

## Exercises covered
- [x] Route /api/students/** → student-service (lb://STUDENT-SERVICE)
- [x] Route /api/courses/** → course-service (lb://COURSE-SERVICE)
- [x] Route /api/marks/** → marks-service (lb://MARKS-SERVICE)
- [x] StripPrefix=1 so /api/students/1 reaches the service as /students/1

## Prerequisites
- JDK 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)

## How to run
```bash
mvn spring-boot:run
```

## Endpoints and sample requests
```bash
curl -X GET http://localhost:8080/api/students
```
```bash
curl -X POST http://localhost:8080/api/students \
  -H "Content-Type: application/json" \
  -d '{"studentName":"Aarav Sharma","department":"CSE","email":"aarav@example.com","marks":88.5}'
```
```bash
curl -X GET http://localhost:8080/api/courses
```
```bash
curl -X GET http://localhost:8080/api/marks
```

Inspect live routes: `curl http://localhost:8080/actuator/gateway/routes`

Responses shown are the *expected* shape from the code — run the requests
yourself (Postman or curl) and compare. IDs and timestamps will differ.

## Screenshots
See `screenshots/README.md` for exactly what to capture after a successful run.

Start Eureka and the three services before the gateway.
