# Kafka + Resilience Notes

## Kafka configuration
- Topic: `student-events` (`STUDENT_EVENTS_TOPIC`), key = studentId
  (keeps one student's events ordered), value = JSON string.
- Producer: `KafkaTemplate<String,String>`; publish failures are logged
  and do not roll back the registration (the student row is the source
  of truth; see Day 39 review notes for the outbox-pattern improvement).
- Consumer group: `marks-service`; `auto-offset-reset=earliest` so a
  fresh consumer reads existing events. Consumption is idempotent for
  the default marks record (`existsByStudentId` check).

## Circuit breaker configuration (student-service application.properties)
| Property | Value | Meaning |
|---|---|---|
| sliding-window-size | 5 | last 5 calls are evaluated |
| minimum-number-of-calls | 3 | breaker can open after 3 calls |
| failure-rate-threshold | 50% | open when >=50% fail |
| wait-duration-in-open-state | 10s | fail-fast period |
| permitted-number-of-calls-in-half-open-state | 3 | trial calls before closing |
Fallback returns a clearly-labelled `CourseSummary` (`source: "fallback"`)
so the UI can tell degraded data from real data.
