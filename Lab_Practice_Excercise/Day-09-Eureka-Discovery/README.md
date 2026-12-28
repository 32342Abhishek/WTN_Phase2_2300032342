# Day 09 — Netflix OSS and Spring Cloud (Eureka)

Wipro TalentNext — Backend Hands-On Lab (Student Management System).

## Objectives
- Create a Eureka Discovery Server.
- Register Student, Course and Marks services with Eureka.
- Call another service by name using OpenFeign + Spring Cloud LoadBalancer.

## Exercises covered
- [x] Exercise 1: `eureka-server` on port 8761 (`@EnableEurekaServer`)
- [x] Exercise 2: Student Service registers with Eureka (8081)
- [x] Exercise 3: Course Service registers with Eureka (8082)
- [x] Exercise 4: Marks Service registers with Eureka (8083)
- [x] Exercise 5: Verify all services on the Eureka dashboard (http://localhost:8761)
- [x] Exercise 6: `CourseClient` (`@FeignClient(name = "course-service")`) + LoadBalancer; `GET /students/{id}/course/{courseId}`

## Prerequisites
- JDK 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)
- MySQL 8 running locally (tests use H2 and disable the Eureka client)
- Four terminals

## How to run
```bash
export DB_USERNAME=root
export DB_PASSWORD=your_mysql_password
# Terminal 1 — Eureka first
cd Day-09-Eureka-Discovery/eureka-server && mvn spring-boot:run
# Terminal 2
cd Day-09-Eureka-Discovery/student-service && mvn spring-boot:run
# Terminal 3
cd Day-09-Eureka-Discovery/course-service && mvn spring-boot:run
# Terminal 4
cd Day-09-Eureka-Discovery/marks-service && mvn spring-boot:run
```

## Endpoints and sample requests
Start order: Eureka first, then the three services. After ~30 seconds all three appear on the dashboard at **http://localhost:8761** (Exercise 5).
### Seed data, then make the Feign call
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
### Student Service calls Course Service by name (no hard-coded host/port)
```bash
curl -X GET http://localhost:8081/students/1/course/1
```
Expected response:
```json
{
  "studentId": 1, "studentName": "Aarav Sharma",
  "course": { "courseId": 1, "courseName": "Spring Boot", "courseCode": "CS501",
              "department": "CSE", "credits": 4 }
}
```
```bash
curl -X GET http://localhost:8083/marks
```

Responses shown are the *expected* shape from the code — run the requests
yourself (Postman or curl) and compare. IDs and timestamps will differ.

## Screenshots
See `screenshots/README.md` for exactly what to capture after a successful run.

## How discovery works here
Each client sets `spring.application.name` and `eureka.client.service-url.defaultZone=http://localhost:8761/eureka/`. Feign resolves `course-service` through the registry, and LoadBalancer chooses an instance — start a second course-service on another port (`--server.port=8092`) and calls are balanced across both.
