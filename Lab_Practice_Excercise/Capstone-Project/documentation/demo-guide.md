# Demo Guide

Full timed script: see `../../Day-40-Capstone-Final-Demo/demo-script.md`.
Quick sequence once everything is running (see `../README.md` run order):

1. Open Eureka (http://localhost:8761) - show STUDENT-SERVICE, COURSE-SERVICE,
   MARKS-SERVICE and API-GATEWAY registered.
2. Open the frontend (http://localhost:5173), login as `admin`.
3. Register a student with a course selected; show the dashboard count,
   the Kafka notification, and the default marks record on the Marks page.
4. Click **Course** for that student (Feign call through the circuit breaker).
5. Stop course-service, click **Course** again - show the fallback response
   instead of an error page; restart course-service.
6. Logout, login as `student`, show that create/delete actions are blocked (403).
7. Show Swagger UI and the Postman collection; run the unit tests
   (`mvn test` in student-service) live if time permits.
