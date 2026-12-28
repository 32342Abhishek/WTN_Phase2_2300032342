# Day 34 - Capstone Project Setup and Architecture

**Project selected:** Student Management System (end-to-end full stack).
The integrated implementation lives in [`../Capstone-Project/`](../Capstone-Project/README.md);
this folder holds the Day 34 design deliverables.

## Exercises covered
1. Select a capstone project - Student Management System (see `problem-statement.md`).
2. Prepare system architecture - `architecture.md` (Mermaid diagram, also in
   `../Capstone-Project/documentation/architecture.md`).
3. Identify frontend modules, backend microservices, database tables, REST
   endpoints and Kafka events - `modules-and-design.md`.
4. Create GitHub repository - `WTN-FullStack-Practice` (this repo).
5. Create separate frontend and backend folders - see structure below.

## Repository structure
```
Capstone-Project/
|-- frontend/          React (Login, Dashboard, Registration, Courses, Marks)
|-- student-service/   8081 - students + auth/JWT + Kafka producer
|-- course-service/    8082 - courses
|-- marks-service/     8083 - marks + Kafka consumer
|-- api-gateway/       8080 - single entry point
|-- eureka-server/     8761 - service discovery
|-- database/          schema.sql, seed-data.sql
`-- documentation/     architecture, API reference, Postman, demo guide
```

## How to verify this phase
Read `architecture.md` and `modules-and-design.md`, then compare them with
the folders under `../Capstone-Project/`. Add your architecture screenshot
(rendered Mermaid diagram) to `screenshots/` after reviewing it.
