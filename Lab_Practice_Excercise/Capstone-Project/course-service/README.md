# Course Service (port 8082)

Course CRUD with validation, global exception handling and Swagger.
Validates JWTs issued by student-service (shared `JWT_SECRET`).
Writes require ADMIN/FACULTY, deletes require ADMIN.

Run: `mvn spring-boot:run` (see `../README.md`). Swagger UI: http://localhost:8082/swagger-ui.html
