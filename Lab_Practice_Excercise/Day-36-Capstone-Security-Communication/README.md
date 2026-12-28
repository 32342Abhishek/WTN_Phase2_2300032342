# Day 36 - Microservices Communication and Security

Implementation: `../Capstone-Project/eureka-server/`, `api-gateway/`, and the
`security/` + `client/` packages in the services.

## Exercises covered
1. Register services with Eureka - `spring-cloud-starter-netflix-eureka-client`
   in every service; dashboard http://localhost:8761.
2. Configure Spring Cloud Gateway - routes `/api/students/**` + `/api/auth/**`
   -> student-service, `/api/courses/**` -> course-service,
   `/api/marks/**` -> marks-service (`lb://` discovery-based routing, CORS).
3. Communication between microservices - OpenFeign `CourseClient` in
   student-service (`GET /api/students/{id}/course`), load-balanced via Eureka.
4. Spring Security - stateless filter chain in each service, BCrypt passwords.
5. JWT authentication - issued by student-service (`/api/auth/login`),
   validated locally by course/marks using the shared `JWT_SECRET`.
6. Role-based authorization - ADMIN / FACULTY / STUDENT (see table below).
7. Test unauthorized and authorized requests - `security-test-cases.md`.

## Roles
| Role | GET | POST/PUT | DELETE |
|---|---|---|---|
| (none) | 401 | 401 | 401 |
| STUDENT | 200 | 403 | 403 |
| FACULTY | 200 | 200/201 | 403 |
| ADMIN | 200 | 200/201 | 204 |

Demo users and seeding: `../Capstone-Project/README.md`.
Add Eureka dashboard + 401/403 Postman screenshots from your run to `screenshots/`.
