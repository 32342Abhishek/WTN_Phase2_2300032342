# Exercise 2 — GenAI explanation of a Spring Boot exception

Prompt used: *"Explain this Spring Boot exception and suggest debugging steps:
`org.springframework.dao.DataIntegrityViolationException: could not execute
statement [Duplicate entry 'aarav@example.com' for key 'students.uk_students_email']`"*


## What it means

`DataIntegrityViolationException` is Spring's translation of a database
constraint violation. Here the insert/update into `students` failed because
`email` has a unique constraint (`uk_students_email`, declared on the
`Student` entity) and a row with `aarav@example.com` already exists. The
transaction is rolled back, so no partial data is saved. In the Day 04
project this situation is caught earlier and returned as a clean
`409 Conflict` via `DuplicateStudentException`; without that check it
surfaces as a 500.

## Debugging steps

1. **Read the root cause**, not just the top line: the nested
   `SQLIntegrityConstraintViolationException` names the table, column value
   and constraint.
2. **Reproduce**: `SELECT * FROM students WHERE email = 'aarav@example.com';`
   in `studentdb` to confirm the existing row.
3. **Check the code path**: is the client retrying a POST, or is
   `createStudent` being called with an id already set (merge instead of
   persist)? Day 04+ services null the id before `save()`.
4. **Decide the API contract**: duplicate email should be a client error
   (409), so validate with `existsByEmail` before saving and handle it in
   `@ControllerAdvice` (see Day 04).
5. **Verify the fix**: repeat the duplicate POST and confirm a 409 with a
   readable message instead of a stack trace; add a regression test
   (`duplicateEmailReturns409` on Day 04).

Related exceptions worth knowing: `StudentNotFoundException` (404, domain
exception), `MethodArgumentNotValidException` (400, Bean Validation),
`FeignException` (downstream service error — handled by the Day 11 circuit
breaker fallback).
