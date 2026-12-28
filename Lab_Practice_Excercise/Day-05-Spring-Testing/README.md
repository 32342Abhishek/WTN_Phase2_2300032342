# Day 05 — Spring Testing and Mocking

Wipro TalentNext — Backend Hands-On Lab (Student Management System).

## Objectives
- Write JUnit 5 unit tests for `StudentService`.
- Mock the repository with Mockito (`@Mock`, `@InjectMocks`, `when/thenReturn`, `verify`).
- Write MockMvc integration tests for the REST endpoints.

## Exercises covered
- [x] Exercise 1: JUnit tests for `StudentService` (`StudentServiceTest`)
- [x] Exercise 2: Creation, retrieval, not-found and deletion cases
- [x] Exercise 3: Mockito — `@Mock`, `@InjectMocks`, `when()`, `thenReturn()`, `verify()` (incl. `never()`)
- [x] Exercise 4: MockMvc integration tests (`StudentControllerIntegrationTest`) covering the full CRUD flow

## Prerequisites
- JDK 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)
- MySQL 8 only if you run the app; tests use the H2 `test` profile

## How to run
```bash
cd Day-05-Spring-Testing
mvn test
# To also run the app against MySQL:
export DB_USERNAME=root
export DB_PASSWORD=your_mysql_password
mvn spring-boot:run
```

## Endpoints and sample requests
The application under test exposes the usual student CRUD API:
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
curl -X GET http://localhost:8080/students
```
```bash
curl -X GET http://localhost:8080/students/1
```
```bash
curl -X PUT http://localhost:8080/students/1 \
  -H "Content-Type: application/json" \
  -d '{"studentName":"Aarav Sharma","department":"CSE","email":"aarav@example.com","marks":88.5}'
```
```bash
curl -X DELETE http://localhost:8080/students/1
```

### Test report
```bash
mvn test
# Expected: Tests run: 8, Failures: 0, Errors: 0  (6 Mockito service tests + 2 MockMvc tests)
```

Responses shown are the *expected* shape from the code — run the requests
yourself (Postman or curl) and compare. IDs and timestamps will differ.

## Screenshots
See `screenshots/README.md` for exactly what to capture after a successful run.

## Test layout
| Class | Type | What it proves |
|---|---|---|
| `StudentServiceTest` | Unit (Mockito, no Spring) | Service logic in isolation; repository interactions verified |
| `StudentControllerIntegrationTest` | Integration (`@SpringBootTest` + MockMvc + H2) | Real HTTP → controller → service → JPA flow |
