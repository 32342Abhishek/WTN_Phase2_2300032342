# Final Demo Script (approx. 12-15 minutes)

## Before you start
Stack running (MySQL, Kafka, Eureka, 3 services, gateway, frontend),
browser tabs open: Eureka (8761), frontend (5173), Swagger (8081),
Postman with the collection imported, terminal in `student-service`.

## 1. Introduction + problem (1-2 min)
"This is a Student Management System built as Spring Boot microservices
with a React frontend. Institutes track students, courses and marks in
spreadsheets - no role security, manual updates between modules. This
system fixes that with one secured API over independent services."
Show the repo structure (day folders + Capstone-Project).

## 2. Architecture + database (2 min)
Show the Mermaid diagram (`documentation/architecture.md`): frontend ->
gateway -> student/course/marks services, Eureka, Kafka, one MySQL
database per service. Show `database/schema.sql` tables briefly.

## 3. Frontend + JWT + roles (3 min)
Login as `admin` (JWT issued by student-service). Tour dashboard,
courses, marks. Logout, login as `student`: read-only UI. Mention
401 (no/expired token) vs 403 (role too low), enforced by the backend.

## 4. Backend APIs + communication (3 min)
As admin, register a student with a course. Show the student in the
table, then **Course** button (Feign call student->course through
Eureka). Show Eureka dashboard with all services registered, and one
Swagger/Postman call through the gateway (8080).

## 5. Kafka + notifications (2 min)
Point at the dashboard notification and the default marks record
created by the marks-service consumer from the `student-events` topic.
Optionally show `GET /api/marks/notifications` in Postman.

## 6. Circuit breaker (2 min)
Stop course-service, click **Course** again: fallback response, no
crash. Restart it, wait for HALF_OPEN, show real data returning.
Name the states: CLOSED -> OPEN -> HALF_OPEN -> CLOSED.

## 7. Testing + documentation + close (2 min)
Run `mvn test` in student-service (JUnit/Mockito/MockMvc). Show the
Postman collection, API reference and Day 39 GenAI log. Close with
limitations/future work: httpOnly cookie instead of localStorage,
transactional outbox for Kafka, CI/CD deployment.

## If something breaks live
Fall back to screenshots/video in `screenshots/`, then debug with the
Day 39 checklist - explaining the debugging steps is part of the demo.
