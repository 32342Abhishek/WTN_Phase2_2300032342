# API Gateway (port 8080)

Single entry point for the frontend. Routes (resolved through Eureka):

| Path | Service |
|---|---|
| `/api/students/**`, `/api/auth/**` | student-service (8081) |
| `/api/courses/**` | course-service (8082) |
| `/api/marks/**` | marks-service (8083) |

Run: `mvn spring-boot:run` (start Eureka and the services first).
