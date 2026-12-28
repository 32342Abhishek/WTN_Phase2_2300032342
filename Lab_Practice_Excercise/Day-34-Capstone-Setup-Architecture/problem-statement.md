# Problem Statement

## Background
Training institutes manage student registrations, course allocations and
marks in disconnected spreadsheets and standalone tools. Records get
duplicated, searching is manual, there is no role-based access control,
and downstream modules (like marks) are updated by hand whenever a new
student registers.

## Objective
Build an end-to-end Student Management System that:
- lets ADMIN/FACULTY register and manage students, courses and marks,
  while STUDENT users get read-only access (JWT + roles);
- exposes one API entry point (API Gateway) over independent
  microservices registered with Eureka;
- automatically notifies the marks module when a student registers
  (Kafka `student-events` topic) and creates a default marks record;
- stays usable when a downstream service is down (Resilience4J
  circuit breaker with fallback);
- is documented (Swagger, Postman, architecture) and tested
  (JUnit/Mockito/MockMvc).

## Scope
In scope: auth, student/course/marks CRUD, search, notifications,
dashboard. Out of scope: payments, email/SMS gateways, attendance,
production deployment hardening.
