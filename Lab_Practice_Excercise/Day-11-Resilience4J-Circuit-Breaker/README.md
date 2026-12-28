# Day 11 — Circuit Breaker using Resilience4J

Wipro TalentNext — Backend Hands-On Lab (Student Management System).

## Objectives
- Integrate Resilience4J into Student Service.
- Configure failure threshold, wait duration and a fallback method.
- Simulate Course Service failure and observe CLOSED → OPEN → HALF_OPEN.

## Exercises covered
- [x] Exercise 1: Resilience4J 2.2.0 (`resilience4j-spring-boot3`) + AOP in Student Service
- [x] Exercise 2: Circuit breaker config — 50% failure threshold, window 5, min calls 5, wait 10s, 3 half-open trial calls; `courseDetailsFallback`
- [x] Exercise 3: Simulate failure via `GET /courses/simulate-failure` (`simulateFailure=true`) or by stopping Course Service
- [x] Exercise 4: Fallback response with `"source": "fallback"`
- [x] Exercise 5: States observed via `/actuator/circuitbreakers` and `/actuator/health`

## Prerequisites
- JDK 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)
- MySQL 8 running locally (tests use H2)
- Three terminals

## How to run
```bash
export DB_USERNAME=root
export DB_PASSWORD=your_mysql_password
# Terminal 1
cd Day-11-Resilience4J-Circuit-Breaker/eureka-server && mvn spring-boot:run
# Terminal 2
cd Day-11-Resilience4J-Circuit-Breaker/course-service && mvn spring-boot:run
# Terminal 3
cd Day-11-Resilience4J-Circuit-Breaker/student-service && mvn spring-boot:run
# Unit tests:
cd Day-11-Resilience4J-Circuit-Breaker/student-service && mvn test
```

## Endpoints and sample requests
Start Eureka, Course Service, then Student Service. Seed one course and one student:
```bash
curl -X POST http://localhost:8082/courses \
  -H "Content-Type: application/json" \
  -d '{"courseName":"Spring Boot","courseCode":"CS501","department":"CSE","credits":4}'
```
```bash
curl -X POST http://localhost:8081/students \
  -H "Content-Type: application/json" \
  -d '{"studentName":"Aarav Sharma","department":"CSE","email":"aarav@example.com","marks":88.5}'
```
### Healthy call (breaker CLOSED)
```bash
curl -X GET 'http://localhost:8081/students/1/course-details?courseId=1'
```
Expected response:
```json
{
  "studentId": 1, "studentName": "Aarav Sharma", "courseId": 1,
  "courseName": "Spring Boot", "source": "course-service",
  "message": "Course fetched from Course Service"
}
```
### Simulate failure (Exercise 3) — repeat 5 times to trip the breaker
```bash
for i in 1 2 3 4 5; do
  curl -s 'http://localhost:8081/students/1/course-details?courseId=1&simulateFailure=true'; echo
done
```
Expected fallback response (Exercise 4):
```json
{
  "studentId": 1, "studentName": null, "courseId": 1, "courseName": null,
  "source": "fallback",
  "message": "Course Service is unavailable right now (FeignException$InternalServerError). Please try again later."
}
```
### Observe breaker state (Exercise 5)
```bash
curl http://localhost:8081/actuator/circuitbreakers
curl http://localhost:8081/actuator/health
# Wait 10s (wait-duration-in-open-state), then call the healthy URL again:
curl 'http://localhost:8081/students/1/course-details?courseId=1'
```

Responses shown are the *expected* shape from the code — run the requests
yourself (Postman or curl) and compare. IDs and timestamps will differ.

## Screenshots
See `screenshots/README.md` for exactly what to capture after a successful run.

## Circuit breaker states
| State | Meaning | How you see it here |
|---|---|---|
| CLOSED | Calls pass through; failures are counted | Healthy calls succeed |
| OPEN | Calls fail fast into the fallback for 10s | After 5 failing calls, even healthy calls return the fallback instantly |
| HALF_OPEN | A few trial calls are allowed through | After the 10s wait, the next healthy call succeeds and the breaker closes |

Configuration lives in `student-service/src/main/resources/application.properties` (`resilience4j.circuitbreaker.instances.courseService.*`).
