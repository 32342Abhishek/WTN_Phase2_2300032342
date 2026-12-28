# Day 13 — GenAI and Backend Mini-Project

Wipro TalentNext — Backend Hands-On Lab (Student Management System).

## Objectives
- Use GenAI for test cases, exception explanation, SQL generation and code review.
- Assemble the backend mini-project: microservices + Eureka + Gateway + Resilience4J + Kafka + MySQL + Swagger + tests.

## Exercises covered
- [x] Exercise 1: GenAI REST API test cases — `docs/genai-rest-api-test-cases.md`
- [x] Exercise 2: GenAI exception explanation + debugging steps — `docs/genai-exception-explanation.md`
- [x] Exercise 3: GenAI SQL queries verified against `database/schema.sql` — `docs/genai-sql-queries.md`
- [x] Exercise 4: GenAI code review with improvements applied — `docs/genai-code-review.md`
- [x] Exercise 5: Backend mini-project assembled (services below)

## Prerequisites
- JDK 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)
- Docker + Docker Compose (Option A) or MySQL 8 + Kafka (Option B)

## How to run
```bash
# Option A — everything in Docker (build jars first):
cd Day-13-GenAI-Backend-MiniProject
for s in eureka-server api-gateway student-service course-service marks-service; do
  (cd $s && mvn -q -DskipTests package)
done
docker compose up --build
# Option B — infrastructure in Docker, services via Maven:
docker compose up -d mysql zookeeper kafka
export DB_USERNAME=root DB_PASSWORD=change-me-local
# then in separate terminals, in order: eureka-server, course-service,
# marks-service, student-service, api-gateway  (mvn spring-boot:run each)
# Unit tests: mvn test inside student-service / course-service
```

## Endpoints and sample requests
All client traffic goes through the gateway on port 8080:
```bash
curl -X POST http://localhost:8080/api/courses \
  -H "Content-Type: application/json" \
  -d '{"courseName":"Spring Boot","courseCode":"CS501","department":"CSE","credits":4}'
```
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
curl -X GET 'http://localhost:8080/api/students/1/course-details?courseId=1'
```
```bash
curl -X GET http://localhost:8080/api/marks/student/1
```
Expected response:
```json
[
  { "marksId": 1, "studentId": 1, "courseId": null, "score": 0.0, "grade": "PENDING" }
]
```
```bash
curl -X PUT http://localhost:8080/api/marks/1 \
  -H "Content-Type: application/json" \
  -d '{"studentId":1,"courseId":1,"score":88.5}'
```

Import `postman/WTN-Backend-MiniProject.postman_collection.json` into Postman for the full request set. Swagger UI: http://localhost:8081/swagger-ui.html

Responses shown are the *expected* shape from the code — run the requests
yourself (Postman or curl) and compare. IDs and timestamps will differ.

## Screenshots
See `screenshots/README.md` for exactly what to capture after a successful run.

## Mini-project components
| Component | Folder | Port |
|---|---|---|
| Student Registration Service (JPA, validation, Swagger, Kafka producer, circuit breaker) | `student-service` | 8081 |
| Course Management Service | `course-service` | 8082 |
| Marks Management Service (Kafka consumer) | `marks-service` | 8083 |
| Eureka Server | `eureka-server` | 8761 |
| API Gateway | `api-gateway` | 8080 |
| MySQL + Kafka | `docker-compose.yml` | 3306 / 9092 |

Architecture diagram: `docs/architecture.md`.

## Submission checklist
- [x] Source code (this folder)
- [ ] GitHub repository URL (push this repo and add the link)
- [x] Postman collection (`postman/WTN-Backend-MiniProject.postman_collection.json`)
- [x] Database scripts (`database/schema.sql`)
- [x] Architecture diagram (`docs/architecture.md`, Mermaid)
- [ ] Screenshots (capture your own run — see `screenshots/README.md`)
