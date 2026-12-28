# Exercise 4 — GenAI code review of a service class

Prompt used: *"Review this Spring Boot StudentService class and identify
possible improvements: field injection with @Autowired, findById().get()
without checking, no transaction annotations, save() used for both create
and update without duplicate checks."*

## Findings and improvements applied

The reviewed style (field injection, unsafe `Optional.get()`, missing
transactions) is **not** what this repo contains — the improvements below
are already applied in `student-service` here and in Days 04–05:

| # | Issue in reviewed code | Improvement applied in this repo |
|---|---|---|
| 1 | `@Autowired` field injection — hard to unit test | Constructor injection with `final` fields (works with Mockito `@InjectMocks`, Day 05) |
| 2 | `findById(id).get()` throws `NoSuchElementException` (500) | `.orElseThrow(() -> new StudentNotFoundException(id))` → clean 404 |
| 3 | No `@Transactional` — lazy loading / partial writes risk | `@Transactional` on the service, `readOnly = true` on queries |
| 4 | Create could silently overwrite an existing row if id is set | `student.setStudentId(null)` before `save()` on create |
| 5 | No duplicate-email check → raw DB constraint error | `existsByEmail` check + `DuplicateStudentException` → 409 (Day 04) |
| 6 | Validation only in the controller | `@Valid` at the boundary **and** a marks guard in the service (Day 04) |
| 7 | Downstream call failure propagates to the client | Resilience4J circuit breaker + fallback (Day 11, reused here) |
| 8 | Side-effects (events) scattered in controller | Registration event published from the service after save (Day 12, reused here) |

## Example: before → after

```java
// Before (reviewed code)
@Autowired
private StudentRepository repo;

public Student getStudent(Long id) {
    return repo.findById(id).get();          // crashes when absent
}

// After (this repo)
private final StudentRepository studentRepository;

public StudentService(StudentRepository studentRepository, ...) {
    this.studentRepository = studentRepository;
}

@Transactional(readOnly = true)
public Student getStudentById(Long id) {
    return studentRepository.findById(id)
            .orElseThrow(() -> new StudentNotFoundException(id));
}
```
