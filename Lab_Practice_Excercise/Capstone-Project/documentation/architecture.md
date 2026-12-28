# Architecture - Student Management System (Capstone)

## Problem statement
Training institutes manage student registrations, courses and marks in
disconnected spreadsheets, so records are duplicated, hard to search and
impossible to secure by role. This capstone builds one end-to-end system:
a React frontend over Spring Boot microservices (student, course, marks)
behind an API gateway, with service discovery, JWT security, Kafka events
and a circuit breaker, backed by MySQL.

## System architecture

```mermaid
flowchart LR
    User([Admin / Faculty / Student]) --> FE[React Frontend<br/>Vite :5173]
    FE -->|REST + JWT| GW[API Gateway<br/>Spring Cloud Gateway :8080]
    GW -->|/api/auth/** /api/students/**| SS[Student Service :8081]
    GW -->|/api/courses/**| CS[Course Service :8082]
    GW -->|/api/marks/**| MS[Marks Service :8083]
    SS -. register/discover .-> EU[Eureka Server :8761]
    CS -. register/discover .-> EU
    MS -. register/discover .-> EU
    GW -. discover .-> EU
    SS -->|Feign + Resilience4J<br/>circuit breaker| CS
    SS -->|publish student-registered| KF[(Kafka topic<br/>student-events)]
    KF -->|consume: notification +<br/>default marks record| MS
    SS --> DB1[(MySQL studentdb)]
    CS --> DB2[(MySQL coursedb)]
    MS --> DB3[(MySQL marksdb)]
```

## Request / event flows
1. **Login:** frontend posts to `/api/auth/login` (gateway -> student-service);
   student-service verifies the BCrypt password and returns a signed JWT
   containing `username` and `role` claims.
2. **Authorized call:** frontend sends `Authorization: Bearer <token>`;
   course/marks services validate the same shared `JWT_SECRET` locally -
   no call back to student-service is needed.
3. **Student registration:** `POST /api/students` saves the student, then
   publishes a `STUDENT_REGISTERED` JSON event to Kafka topic
   `student-events`. Marks-service consumes it, stores a notification
   (`student_event_logs`) and creates a default marks record.
4. **Course lookup:** `GET /api/students/{id}/course` calls course-service
   through OpenFeign (Eureka + LoadBalancer). A Resilience4J circuit
   breaker returns a fallback response if course-service is unavailable.

## Roles
| Role | Read | Create/Update | Delete |
|---|---|---|---|
| STUDENT | yes | no (403) | no (403) |
| FACULTY | yes | yes | no (403) |
| ADMIN | yes | yes | yes |
Unauthenticated requests return **401**; authenticated but under-privileged
requests return **403**.

## Technology choices
Java 17, Spring Boot 3.3.5, Spring Cloud 2023.0.3 (Eureka, Gateway,
OpenFeign, LoadBalancer), Resilience4J 2.2.0, Spring Security + JWT
(jjwt 0.12.6), Spring Data JPA + MySQL, Apache Kafka, springdoc-openapi
2.6.0 (Swagger UI), JUnit 5 + Mockito + MockMvc, React 18 + Vite +
react-router-dom + Axios.
