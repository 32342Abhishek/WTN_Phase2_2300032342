# Failure Test Steps (Day 38)

## A. Circuit breaker (course-service down)
1. Start the full stack; login as admin; register a student with a course.
2. Dashboard -> **Course** button: alert shows the real course name and
   `source: course-service`.
3. Stop course-service (Ctrl+C in its terminal, or
   `docker compose stop course-service`).
4. Click **Course** again a few times. Expected: the request still
   succeeds with the fallback message
   ("Course service unavailable - fallback response", `source: fallback`)
   instead of a 500 error. After repeated failures the breaker opens
   (failure-rate-threshold 50%, sliding window 5) and calls fail fast
   to the fallback for `wait-duration-in-open-state` (10s).
5. Check breaker state: `GET http://localhost:8081/actuator/health`
   (circuit breakers component) while logged in as an authorized user.
6. Restart course-service, wait ~10s (HALF_OPEN trial calls), click
   **Course** again: real course data returns and the breaker closes.
States to observe and screenshot: CLOSED -> OPEN -> HALF_OPEN -> CLOSED.

## B. Kafka consumer down (marks-service stopped)
1. Stop marks-service. Register a new student - registration still
   returns 201 (event waits in the topic).
2. Restart marks-service. Expected: it consumes the queued event,
   a notification appears at `GET /api/marks/notifications`, and a
   default marks record exists for the new student.
3. Optional: inspect the topic with
   `docker exec sms-kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic student-events --from-beginning`.

Record your actual observations/screenshots in `screenshots/`.
