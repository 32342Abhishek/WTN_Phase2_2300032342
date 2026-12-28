# Modules and Design Inventory

## Frontend modules (`../Capstone-Project/frontend/src/`)
| Module | Path | Purpose |
|---|---|---|
| Login / Create account | `pages/Login.jsx`, `pages/Register.jsx` | JWT login + self-registration |
| Student Dashboard | `pages/Dashboard.jsx` | Counts, student table, search, notifications |
| Student Registration | `pages/RegisterStudent.jsx` | Create student + course selection |
| Course Management | `pages/Courses.jsx` | Course CRUD |
| Marks Management | `pages/Marks.jsx` | Marks CRUD + filter by student |
| Auth context / Axios client | `context/AuthContext.jsx`, `api/axiosClient.js` | Token storage, Authorization header, 401 handling |
| Protected routes | `components/ProtectedRoute.jsx` | Redirect to login when unauthenticated |

## Backend microservices
| Service | Port | Database | Responsibility |
|---|---|---|---|
| student-service | 8081 | studentdb | Students CRUD, auth/JWT issuing, Kafka producer, Feign + circuit breaker |
| course-service | 8082 | coursedb | Course CRUD |
| marks-service | 8083 | marksdb | Marks CRUD, Kafka consumer, notifications |
| api-gateway | 8080 | - | Routing `/api/**`, CORS |
| eureka-server | 8761 | - | Service discovery |

## Database tables
| Database | Table | Key columns |
|---|---|---|
| studentdb | students | student_id PK, student_name, department, email UNIQUE, marks, course_id, created_at |
| studentdb | app_users | id PK, username UNIQUE, password (BCrypt), email, role |
| coursedb | courses | course_id PK, course_code UNIQUE, course_name, department, credits, duration_weeks, description |
| marksdb | marks | marks_id PK, student_id, course_id, subject, marks_obtained, max_marks, grade |
| marksdb | student_event_logs | id PK, event_type, student_id, message, received_at |
DDL: `../Capstone-Project/database/schema.sql`; sample rows: `seed-data.sql`.
Services own their databases; cross-service references (student.course_id,
marks.student_id) are plain ids resolved through APIs/events, not FK joins.

## REST API endpoints
Full table: `../Capstone-Project/documentation/api-endpoints.md`.
Summary: `/api/auth/**` (register/login/me), `/api/students/**` (+ search,
+ `/{id}/course`), `/api/courses/**` (+ by department), `/api/marks/**`
(+ by student, + notifications). Writes: ADMIN/FACULTY; deletes: ADMIN.

## Kafka events
| Topic | Producer | Consumer | Payload |
|---|---|---|---|
| `student-events` | student-service (on student creation) | marks-service | JSON: eventType=STUDENT_REGISTERED, studentId, studentName, department, email, courseId, occurredAt |
Consumer action: store notification in `student_event_logs`; create a
default "Orientation" marks record for new students.
