# Student Service (port 8081)

Student registration CRUD, JWT authentication (register/login/me), Kafka producer
for `student-events`, and a Feign call to course-service protected by a
Resilience4J circuit breaker (`GET /api/students/{id}/course`).

Run: `mvn spring-boot:run` (see `../README.md` for environment variables and run order).
Swagger UI: http://localhost:8081/swagger-ui.html
