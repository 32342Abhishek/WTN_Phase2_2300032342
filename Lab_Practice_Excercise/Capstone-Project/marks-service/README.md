# Marks Service (port 8083)

Marks CRUD plus a Kafka consumer on the `student-events` topic: each
student-registered event creates a notification record
(`GET /api/marks/notifications`) and a default marks record for new students.
Validates JWTs issued by student-service (shared `JWT_SECRET`).

Run: `mvn spring-boot:run` (see `../README.md`). Swagger UI: http://localhost:8083/swagger-ui.html
