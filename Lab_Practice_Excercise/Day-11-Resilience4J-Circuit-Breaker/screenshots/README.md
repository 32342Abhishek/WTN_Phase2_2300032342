# Screenshots to capture — Day 11 — Resilience4J

Do not add stock or edited images. Run the project yourself, then save your own
screenshots in this folder using the names below so the evaluator can follow
the execution in order.

1. **01-healthy-call.png** — course-details success with source=course-service
2. **02-fallback.png** — simulateFailure=true fallback response
3. **03-breaker-open.png** — /actuator/circuitbreakers showing state OPEN after repeated failures
4. **04-breaker-recovered.png** — after waiting 10s, healthy call succeeds (HALF_OPEN → CLOSED)
5. **05-tests.png** — student-service `mvn test` BUILD SUCCESS

Tip: keep the terminal/Postman request and the response visible in the same
shot where possible, and crop out any passwords or tokens.
