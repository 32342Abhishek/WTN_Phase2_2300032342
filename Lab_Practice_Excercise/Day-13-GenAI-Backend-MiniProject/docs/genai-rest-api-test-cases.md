# Exercise 1 — GenAI-generated REST API test cases

Prompt used: *"Generate REST API test cases for a Student Management API with
CRUD endpoints, validation (name non-empty, valid email, marks 0–100),
duplicate-email conflict and a circuit-breaker fallback. Give method, URL,
request body, expected status and expected response checks."*

The generated cases below were reviewed against the actual API in this repo
(status codes and field names match the controllers). Run them through the
gateway (`http://localhost:8080`) or import the Postman collection.

| # | Case | Request | Expected |
|---|---|---|---|
| 1 | Create valid student | POST /api/students `{"studentName":"Aarav Sharma","department":"CSE","email":"aarav@example.com","marks":88.5}` | 201, body contains generated `studentId` |
| 2 | Get all students | GET /api/students | 200, JSON array |
| 3 | Get student by id | GET /api/students/1 | 200, matching student |
| 4 | Get unknown student | GET /api/students/9999 | 404 |
| 5 | Update student | PUT /api/students/1 (marks 91.0) | 200, marks updated |
| 6 | Delete student | DELETE /api/students/1 | 204, subsequent GET → 404 |
| 7 | Empty name | POST with `"studentName":""` | 400 |
| 8 | Invalid email | POST with `"email":"not-an-email"` | 400 |
| 9 | Marks above range | POST with `"marks":150` | 400 |
| 10 | Marks below range | POST with `"marks":-5` | 400 |
| 11 | Boundary marks 0 and 100 | POST with `"marks":0`, then `"marks":100` | 201 both |
| 12 | Duplicate email | POST same email twice | second request fails (unique constraint) |
| 13 | Create course | POST /api/courses `{"courseName":"Spring Boot","courseCode":"CS501","department":"CSE","credits":4}` | 201 |
| 14 | Course details via Feign | GET /api/students/1/course-details?courseId=1 | 200, `"source":"course-service"` |
| 15 | Circuit-breaker fallback | GET .../course-details?courseId=1&simulateFailure=true (repeat 5×) | 200, `"source":"fallback"` |
| 16 | Kafka side-effect | POST /api/students, then GET /api/marks/student/{id} | initial marks record, grade `PENDING` |
| 17 | Update marks computes grade | PUT /api/marks/1 `{"studentId":1,"courseId":1,"score":88.5}` | 200, `"grade":"B"` |
| 18 | Gateway routing | GET /api/courses vs direct GET :8082/courses | same payload |
