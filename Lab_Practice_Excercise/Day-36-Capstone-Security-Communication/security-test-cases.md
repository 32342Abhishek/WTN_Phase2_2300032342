# Authorized vs Unauthorized Test Cases (Day 36)

Run these against the gateway (`http://localhost:8080`) with Postman or
curl. Expected results are listed; record your actual outcomes and
screenshots yourself.

| # | Scenario | Request | Expected |
|---|---|---|---|
| 1 | No token | GET /api/students (no Authorization header) | 401 |
| 2 | Garbage token | GET /api/students with `Bearer abc` | 401 |
| 3 | Login wrong password | POST /api/auth/login admin/wrong | 404 with "Invalid username or password" |
| 4 | Login admin | POST /api/auth/login admin/admin123 | 200 + JWT, role ADMIN |
| 5 | STUDENT read | GET /api/courses with student token | 200 |
| 6 | STUDENT write | POST /api/courses with student token | 403 |
| 7 | FACULTY write | POST /api/courses with faculty token | 201 |
| 8 | FACULTY delete | DELETE /api/courses/{id} with faculty token | 403 |
| 9 | ADMIN delete | DELETE /api/courses/{id} with admin token | 204 |
| 10 | Cross-service token | student-service token used on GET /api/marks | 200 (shared JWT_SECRET) |
| 11 | Self-register | POST /api/auth/register new user | 201, role STUDENT |
| 12 | Duplicate username | POST /api/auth/register same username | 409 |

Example curl:
```bash
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"admin123"}' | python3 -c 'import sys,json;print(json.load(sys.stdin)["token"])')
curl -H "Authorization: Bearer $TOKEN" http://localhost:8080/api/students
curl -i http://localhost:8080/api/students   # expect 401
```
