# Day 03 — Spring Data JPA Advanced Operations

Wipro TalentNext — Backend Hands-On Lab (Student Management System).

## Objectives
- Paginate and sort student records; filter by department.
- Model One-to-One, One-to-Many and Many-to-Many relationships.
- Write custom JPQL queries with `@Query`.

## Exercises covered
- [x] Exercise 1: Pagination (page/size) and sorting by name and by marks; students by department
- [x] Exercise 2: Student–Address One-to-One, Department–Students One-to-Many, Students–Courses Many-to-Many
- [x] Exercise 3: Custom JPQL (by department, marks above, average marks, name search)

## Prerequisites
- JDK 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)
- MySQL 8 running locally (tests use H2)

## How to run
```bash
export DB_USERNAME=root
export DB_PASSWORD=your_mysql_password
cd Day-03-JPA-Advanced
mvn spring-boot:run
# Tests use H2:
mvn test
```

## Endpoints and sample requests
Sample data (4 students with addresses, departments and courses) is seeded on first run.
### Pagination + sorting
```bash
curl -X GET 'http://localhost:8080/students?page=0&size=2&sortBy=marks&direction=desc'
```
Expected response:
```json
{
  "content": [ { "studentId": 2, "studentName": "Priya Nair", "department": "ECE",
                 "email": "priya@example.com", "marks": 92.0, "city": "Kochi",
                 "courses": ["Java", "React"] } ],
  "page": 0, "size": 2, "totalElements": 4, "totalPages": 2
}
```
```bash
curl -X GET http://localhost:8080/students/sorted/by-name
```
```bash
curl -X GET http://localhost:8080/students/sorted/by-marks
```
```bash
curl -X GET 'http://localhost:8080/students/department/CSE?page=0&size=5'
```
### Create a student with address + courses (relationships)
```bash
curl -X POST http://localhost:8080/students \
  -H "Content-Type: application/json" \
  -d '{"studentName":"Kiran Rao","department":"CSE","email":"kiran@example.com","marks":79.0,"city":"Hyderabad","state":"Telangana","pincode":"500001","courseNames":["Java","Kafka"]}'
```
### Custom JPQL
```bash
curl -X GET http://localhost:8080/students/jpql/department/CSE
```
```bash
curl -X GET http://localhost:8080/students/jpql/marks-above/80
```
```bash
curl -X GET http://localhost:8080/students/jpql/department/CSE/average-marks
```
```bash
curl -X GET 'http://localhost:8080/students/jpql/search?name=aarav'
```

Responses shown are the *expected* shape from the code — run the requests
yourself (Postman or curl) and compare. IDs and timestamps will differ.

## Screenshots
See `screenshots/README.md` for exactly what to capture after a successful run.

## Relationship mapping
| Relationship | Mapping | Join |
|---|---|---|
| Student → Address | `@OneToOne(cascade = ALL)` | `students.address_id` |
| Department → Students | `@OneToMany(mappedBy = "department")` / `@ManyToOne` | `students.department_id` |
| Students ↔ Courses | `@ManyToMany` | `student_courses` join table |

Responses use `StudentResponse` DTOs so lazy collections and bidirectional links never leak into JSON.
