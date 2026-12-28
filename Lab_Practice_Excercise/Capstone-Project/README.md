# Capstone Project - Student Management System

End-to-end full-stack capstone for the Wipro TalentNext programme: React
frontend + Spring Boot microservices (student / course / marks) with
Eureka service discovery, Spring Cloud Gateway, JWT security with roles,
Kafka events, Resilience4J circuit breaker, MySQL and Swagger docs.
Day-wise deliverables are in `../Day-34-*` to `../Day-40-*`; this folder is
the one integrated, runnable system they point to.

## Structure
```
Capstone-Project/
|-- frontend/          React 18 + Vite (5173)
|-- student-service/   Spring Boot (8081) - students, auth/JWT, Kafka producer, Feign + circuit breaker
|-- course-service/    Spring Boot (8082) - courses
|-- marks-service/     Spring Boot (8083) - marks, Kafka consumer + notifications
|-- api-gateway/       Spring Cloud Gateway (8080)
|-- eureka-server/     Eureka discovery (8761)
|-- database/          schema.sql + seed-data.sql (studentdb / coursedb / marksdb)
|-- documentation/     architecture.md, api-endpoints.md, demo-guide.md, postman/
`-- docker-compose.yml MySQL + Kafka (app services under the "app" profile)
```

## Ports
| Component | Port | URL |
|---|---|---|
| Frontend (Vite dev / Docker) | 5173 | http://localhost:5173 |
| API Gateway | 8080 | http://localhost:8080/api/students |
| Student Service | 8081 | http://localhost:8081/swagger-ui.html |
| Course Service | 8082 | http://localhost:8082/swagger-ui.html |
| Marks Service | 8083 | http://localhost:8083/swagger-ui.html |
| Eureka Server | 8761 | http://localhost:8761 |
| MySQL | 3306 | studentdb / coursedb / marksdb |
| Kafka | 9092 | topic `student-events` |

## Prerequisites
JDK 17, Maven 3.9+, Node.js 18+, MySQL 8 (or Docker), Kafka (or Docker).

## Run order
1. **Infrastructure:** `docker compose up -d` (MySQL + Kafka; schema/seed
   scripts run automatically on first MySQL start). Without Docker, start
   your own MySQL/Kafka and run `database/schema.sql` + `seed-data.sql`.
2. **Eureka:** `cd eureka-server && mvn spring-boot:run`
3. **Services** (each in its own terminal):
   `cd student-service && mvn spring-boot:run` (8081),
   `cd course-service && mvn spring-boot:run` (8082),
   `cd marks-service && mvn spring-boot:run` (8083).
   Wait until all three appear on http://localhost:8761.
4. **Gateway:** `cd api-gateway && mvn spring-boot:run` (8080).
5. **Frontend:** `cd frontend && npm install && npm run dev` (5173).

Or run everything in Docker: `docker compose --profile app up --build`,
then open http://localhost:5173.

## Environment variables
| Variable | Used by | Default (local dev only) |
|---|---|---|
| `DB_URL` | each service | `jdbc:mysql://localhost:3306/<db>...` |
| `DB_USERNAME` / `DB_PASSWORD` | each service, compose | `root` / (empty; compose: `rootpassword`) |
| `EUREKA_URL` | services + gateway | `http://localhost:8761/eureka/` |
| `KAFKA_BOOTSTRAP_SERVERS` | student + marks | `localhost:9092` |
| `STUDENT_EVENTS_TOPIC` | student + marks | `student-events` |
| `JWT_SECRET` | student + course + marks (**must match**) | local-dev placeholder - set a long random value |
| `JWT_EXPIRATION_MS` | student | `86400000` (24h) |
| `SEED_DEMO_USERS` | student | `true` |
| `DEMO_ADMIN_PASSWORD` etc. | student | see demo users below |
| `VITE_API_BASE_URL` | frontend | empty (Vite proxy to gateway) |

## Demo users (seeded on first student-service start)
Passwords are stored only as BCrypt hashes (`DataSeeder`); change them via
the `DEMO_*_PASSWORD` variables, or set `SEED_DEMO_USERS=false` to disable.

| Username | Password (default) | Role | Can do |
|---|---|---|---|
| `admin` | `admin123` | ADMIN | read + create/update + delete |
| `faculty` | `faculty123` | FACULTY | read + create/update |
| `student` | `student123` | STUDENT | read only |

Self-registration (`/api/auth/register`, frontend "Create account") always
creates a STUDENT account.

## Tests
`mvn test` in each service (JUnit 5 + Mockito service tests; MockMvc
controller tests in student-service; Kafka consumer tests in marks-service).
Tests use an H2 test profile - no MySQL/Kafka needed.

## API testing
Import `documentation/postman/Student-Management.postman_collection.json`
into Postman, run **Auth > Login**, paste the token into the collection
variable `token`, then run the Students/Courses/Marks requests.
Endpoint reference: `documentation/api-endpoints.md`.
Architecture: `documentation/architecture.md`. Demo: `documentation/demo-guide.md`.
