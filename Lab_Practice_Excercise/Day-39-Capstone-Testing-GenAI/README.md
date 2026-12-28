# Day 39 - Testing, Debugging and GenAI

## Exercises covered
1. JUnit test cases - service tests in all three services
   (`src/test/java/.../service/`).
2. Mockito test cases - `@Mock` repositories/clients, `@InjectMocks`,
   `when/thenReturn`, `verify` (student create + event publish, duplicate
   email, not-found, delete, Feign course call, fallback; course/marks CRUD
   rules; Kafka consumer new vs existing student).
3. Frontend form/validation testing - manual checklist in
   `../Day-37-Capstone-Frontend/frontend-test-checklist.md`.
4. Test all REST APIs - Postman collection + guide in Day 35; MockMvc
   controller tests in student-service (`StudentControllerTest`: list, 404,
   create 201, invalid email 400, delete 204).
5. Debug integration errors - `debugging-checklist.md`.
6. GenAI usage - `genai-usage-log.md` (explanation, debugging, test
   generation, API documentation, code review examples).

## Run the tests
```bash
cd ../Capstone-Project/student-service && mvn test
cd ../course-service && mvn test
cd ../marks-service && mvn test
```
Tests use the H2 test profile (`application-test.properties`); MySQL,
Kafka and Eureka are not required. Record your own test-run output /
screenshots in `screenshots/` - no results are pre-filled here.
