# Day 12 — Event-Driven Microservices using Apache Kafka

Wipro TalentNext — Backend Hands-On Lab (Student Management System).

## Objectives
- Run Kafka locally with Docker Compose.
- Publish a student registration event from Student Service.
- Consume it in Marks Service and create an initial marks record.

## Exercises covered
- [x] Exercise 1: Kafka + Zookeeper (+ MySQL) via `docker-compose.yml`
- [x] Exercise 2: Topic `student-events` created by `KafkaTopicConfig` (`NewTopic` bean)
- [x] Exercise 3: `StudentEventProducer` using `KafkaTemplate<String, String>`
- [x] Exercise 4: Registration event sent on `POST /students` (and `POST /students/{id}/publish-event`)
- [x] Exercise 5: `MarksEventConsumer` with `@KafkaListener` (group `marks-service-group`)
- [x] Exercise 6: Consumer logs and displays the received event; verify via `GET /marks/student/{id}`
- [x] Exercise 7: Student Service → Kafka → Marks Service integration

## Prerequisites
- JDK 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)
- Docker + Docker Compose
- MySQL is provided by the compose file (or use your local MySQL and set `DB_PASSWORD`)

## How to run
```bash
# Terminal 1 — infrastructure
cd Day-12-Kafka-Event-Driven
docker compose up -d
export DB_PASSWORD=change-me-local   # must match docker-compose MySQL password
export DB_USERNAME=root
# Terminal 2
cd student-service && mvn spring-boot:run
# Terminal 3
cd marks-service && mvn spring-boot:run
# Unit tests (no Kafka/MySQL needed): mvn test in each service
# Stop infrastructure: docker compose down
```

## Endpoints and sample requests
Flow: **Student Registration → Kafka Producer → `student-events` topic → Kafka Consumer → Marks Service** (Exercise 7).
### 1. Register a student (publishes the event)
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
Student Service log should show `Published StudentRegisteredEvent[...] to topic student-events ...` and Marks Service log `Received student registration event: ...`.
### 2. Verify Marks Service created the initial record
```bash
curl -X GET http://localhost:8083/marks/student/1
```
Expected response:
```json
[
  { "marksId": 1, "studentId": 1, "courseId": null, "score": 0.0, "grade": "PENDING" }
]
```
### 3. Update the marks once assessed
```bash
curl -X PUT http://localhost:8083/marks/1 \
  -H "Content-Type: application/json" \
  -d '{"studentId":1,"courseId":1,"score":88.5}'
```
### 4. Re-publish an event for an existing student
```bash
curl -X POST http://localhost:8081/students/1/publish-event
```
### 5. Inspect the topic directly (optional)
```bash
docker compose exec kafka kafka-topics --bootstrap-server localhost:9092 --list
docker compose exec kafka kafka-console-consumer --bootstrap-server localhost:9092 --topic student-events --from-beginning
```

Responses shown are the *expected* shape from the code — run the requests
yourself (Postman or curl) and compare. IDs and timestamps will differ.

## Screenshots
See `screenshots/README.md` for exactly what to capture after a successful run.

## Event format
```json
{
  "studentId": 1, "studentName": "Aarav Sharma",
  "email": "aarav@example.com", "department": "CSE",
  "eventType": "STUDENT_REGISTERED", "registeredAt": "2026-12-27T10:15:30"
}
```
Events are JSON strings (String serializer/deserializer) so the contract is visible in `kafka-console-consumer` without a schema registry.
