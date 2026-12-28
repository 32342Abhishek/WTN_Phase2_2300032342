# GenAI Usage Log (Day 39)

Examples of how GenAI assistance was used on this capstone. Review each
item against the code before presenting it - you should be able to
explain every line you submit.

## 1. Code explanation (example prompt + summary)
Prompt: "Explain what `@CircuitBreaker(name = \"courseService\",
fallbackMethod = \"courseFallback\")` does in StudentService."
Summary: Resilience4J wraps the Feign call, tracks recent failures, and
when course-service keeps failing it short-circuits to
`courseFallback(...)` (same parameters + Throwable) so the API returns a
labelled fallback instead of an exception. Configuration lives in
`application.properties` under `resilience4j.circuitbreaker.instances.courseService.*`.

## 2. Debugging suggestion (example)
Symptom: login works but course/marks calls return 401.
GenAI-guided checks: tokens are signed in student-service and verified
in course/marks with the same `JWT_SECRET`; a mismatch (or a restarted
service with a different env value) invalidates every token. Also check
the `Authorization: Bearer ` prefix and token expiry (24h).

## 3. Test case generation (example)
Generated-then-reviewed cases now in `StudentServiceTest`: duplicate
email throws and never saves; not-found throws; delete verifies the
repository call; fallback returns `source="fallback"`. Each generated
test was checked for correct mocking (`existsByEmail`, `save`,
`publishStudentRegistered`) before keeping it.

## 4. API documentation (example)
Endpoint tables in `../Capstone-Project/documentation/api-endpoints.md`
and Swagger `@Operation` summaries were drafted with GenAI help, then
verified against the controllers (paths, roles, status codes).

## 5. Code review (example findings)
- Publishing to Kafka inside the DB transaction can lose/duplicate
  events if the commit fails after publish - production fix: transactional
  outbox pattern. Accepted for capstone scope, noted here.
- `localStorage` JWT storage is XSS-sensitive - production fix:
  httpOnly cookie (see Day 37 notes).
- Demo-user seeding must stay disabled outside local dev
  (`SEED_DEMO_USERS=false`) and demo passwords must be changed.
- `IllegalArgumentException` for marks>max is mapped to 400 by the
  global handler; a dedicated `InvalidMarksException` would be clearer.
