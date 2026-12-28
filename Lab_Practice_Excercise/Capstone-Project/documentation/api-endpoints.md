# API Endpoints

Base URL through the gateway: `http://localhost:8080`
(services are also reachable directly on 8081/8082/8083).
All `/api/**` endpoints except register/login require
`Authorization: Bearer <JWT>`. Swagger UI per service:
`http://localhost:8081/swagger-ui.html` (8082, 8083 likewise).

## Auth (student-service)
| Method | Path | Role | Description |
|---|---|---|---|
| POST | /api/auth/register | public | Create STUDENT account, returns JWT (201) |
| POST | /api/auth/login | public | Login, returns JWT |
| GET | /api/auth/me | any | Current user |

## Students (student-service)
| Method | Path | Role | Description |
|---|---|---|---|
| GET | /api/students | any | List students |
| GET | /api/students/search?name= | any | Search by name |
| GET | /api/students/{id} | any | Get student (404 if missing) |
| POST | /api/students | ADMIN/FACULTY | Register student (201, 409 duplicate email); publishes Kafka event |
| PUT | /api/students/{id} | ADMIN/FACULTY | Update student |
| DELETE | /api/students/{id} | ADMIN | Delete student (204) |
| GET | /api/students/{id}/course | any | Student's course via Feign + circuit breaker (fallback if course-service is down) |

## Courses (course-service)
| Method | Path | Role | Description |
|---|---|---|---|
| GET | /api/courses | any | List courses |
| GET | /api/courses/department/{department} | any | Courses by department |
| GET | /api/courses/{id} | any | Get course |
| POST | /api/courses | ADMIN/FACULTY | Create course (201, 409 duplicate code) |
| PUT | /api/courses/{id} | ADMIN/FACULTY | Update course |
| DELETE | /api/courses/{id} | ADMIN | Delete course (204) |

## Marks (marks-service)
| Method | Path | Role | Description |
|---|---|---|---|
| GET | /api/marks | any | List marks records |
| GET | /api/marks/student/{studentId} | any | Marks for one student |
| GET | /api/marks/notifications | any | Kafka registration notifications |
| GET | /api/marks/{id} | any | Get marks record |
| POST | /api/marks | ADMIN/FACULTY | Create marks (201; grade auto-calculated) |
| PUT | /api/marks/{id} | ADMIN/FACULTY | Update marks |
| DELETE | /api/marks/{id} | ADMIN | Delete marks (204) |

## Error format
```json
{ "timestamp": "2026-12-27T10:15:30", "status": 404, "error": "Not Found",
  "message": "Student not found with id: 99", "path": "/api/students/99", "details": [] }
```
Validation errors return 400 with field messages in `details`.
