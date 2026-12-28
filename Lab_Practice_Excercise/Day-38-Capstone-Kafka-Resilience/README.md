# Day 38 - Kafka Integration and Advanced Features

Implementation: `StudentEventProducer` (student-service), `StudentEventConsumer`
(marks-service), Resilience4J config in student-service.

## Exercises covered
1. Kafka producer + consumer - producer in student-service, consumer in
   marks-service, topic `student-events` (auto-created; broker from
   `docker-compose.yml`, KRaft single node).
2. Publish student registration events - on every `POST /api/students`.
3. Consume in another microservice - marks-service `@KafkaListener`.
4. Notification functionality - each event becomes a row in
   `student_event_logs`, shown on the dashboard and at
   `GET /api/marks/notifications`; new students also get a default
   "Orientation" marks record.
5. Resilience4J circuit breaker - `courseService` breaker around the Feign
   call in `StudentService.getStudentCourse`, with `courseFallback`.
6. Behaviour when a microservice is unavailable - `failure-test-steps.md`.

## Event flow
```mermaid
sequenceDiagram
    participant FE as Frontend
    participant SS as Student Service
    participant KF as Kafka student-events
    participant MS as Marks Service
    FE->>SS: POST /api/students (JWT)
    SS->>SS: save student (studentdb)
    SS->>KF: publish STUDENT_REGISTERED {studentId, studentName, courseId...}
    SS-->>FE: 201 Created
    KF->>MS: deliver event (group marks-service)
    MS->>MS: save notification + default marks record (marksdb)
    FE->>MS: GET /api/marks/notifications
```
