# Day 35 - Backend Microservices Development

Implementation: [`../Capstone-Project/`](../Capstone-Project/README.md)
(`student-service/`, `course-service/`, `marks-service/`).

## Exercises covered
1. Student Registration Service - `student-service` (8081): CRUD + search,
   validation, global exception handling, Swagger.
2. Course Management Service - `course-service` (8082): CRUD + by-department.
3. Marks Management Service - `marks-service` (8083): CRUD + by-student,
   automatic grade calculation.
4. Spring Data JPA - entities/repositories in each service (`model/`, `repository/`).
5. MySQL - one database per service via `DB_URL`/`DB_USERNAME`/`DB_PASSWORD`;
   schema in `../Capstone-Project/database/schema.sql`.
6. REST APIs - controllers under `/api/students`, `/api/courses`, `/api/marks`.
7. Test all APIs using Postman - `postman-testing-guide.md` in this folder and
   the collection in `../Capstone-Project/documentation/postman/`.

## Run this phase
Start MySQL + Kafka (`docker compose up -d` in `../Capstone-Project/`), then
Eureka, the three services and the gateway (run order in
`../Capstone-Project/README.md`). Add Postman/Swagger screenshots of your
own run to `screenshots/`.
