# Day 06 — API Documentation using OpenAPI

Wipro TalentNext — Backend Hands-On Lab (Student Management System).

## Objectives
- Integrate Springdoc OpenAPI into the Student Management app.
- Document every CRUD operation with descriptions, parameters, response codes and schemas.
- Execute the APIs from Swagger UI.

## Exercises covered
- [x] Exercise 1: `springdoc-openapi-starter-webmvc-ui` 2.6.0 + `OpenApiConfig` bean
- [x] Exercise 2: GET/POST/PUT/DELETE operations documented with `@Operation`
- [x] Exercise 3: `@Tag`, `@Parameter`, `@ApiResponses` (200/201/204/400/404) and `@Schema` on the `Student` model
- [x] Exercise 4: Swagger UI at `/swagger-ui.html` — execute each API from the browser

## Prerequisites
- JDK 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)
- MySQL 8 running locally (tests use H2)

## How to run
```bash
export DB_USERNAME=root
export DB_PASSWORD=your_mysql_password
cd Day-06-OpenAPI-Documentation
mvn spring-boot:run
# then open http://localhost:8080/swagger-ui.html
# Tests use H2:
mvn test
```

## Endpoints and sample requests
### Swagger UI (Exercise 4)
Open **http://localhost:8080/swagger-ui.html**, expand `Student Management`, click *Try it out* on each operation and *Execute*.
### Raw OpenAPI JSON
```bash
curl -X GET http://localhost:8080/v3/api-docs
```
### The documented CRUD operations
```bash
curl -X GET http://localhost:8080/students
```
```bash
curl -X GET http://localhost:8080/students/1
```
Expected response:
```json
{
  "studentId": 1,
  "studentName": "Aarav Sharma",
  "department": "CSE",
  "email": "aarav@example.com",
  "marks": 88.5
}
```
```bash
curl -X POST http://localhost:8080/students \
  -H "Content-Type: application/json" \
  -d '{"studentName":"Aarav Sharma","department":"CSE","email":"aarav@example.com","marks":88.5}'
```
Expected response:
```json
{
  "studentId": 1,
  "studentName": "Aarav Sharma",
  "department": "CSE",
  "email": "aarav@example.com",
  "marks": 88.5
}
```
```bash
curl -X PUT http://localhost:8080/students/1 \
  -H "Content-Type: application/json" \
  -d '{"studentName":"Aarav Sharma","department":"CSE","email":"aarav@example.com","marks":88.5}'
```
```bash
curl -X DELETE http://localhost:8080/students/1
```

Responses shown are the *expected* shape from the code — run the requests
yourself (Postman or curl) and compare. IDs and timestamps will differ.

## Screenshots
See `screenshots/README.md` for exactly what to capture after a successful run.

## URLs
| URL | Purpose |
|---|---|
| http://localhost:8080/swagger-ui.html | Interactive documentation |
| http://localhost:8080/v3/api-docs | OpenAPI 3 JSON (import into Postman) |
