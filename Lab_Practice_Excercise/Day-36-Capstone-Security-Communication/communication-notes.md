# Communication Notes

## Discovery + gateway routing
Services register with Eureka under their `spring.application.name`.
The gateway routes with `lb://student-service` etc., so it never
hard-codes host/port and can load-balance multiple instances.
Direct access (8081/8082/8083) still works for debugging/Swagger, but
the frontend and Postman collection only use the gateway (8080).

## Synchronous: Feign
`student-service` -> `CourseClient` (`@FeignClient(name="course-service")`)
forwards the caller's `Authorization` header so course-service can
authorize the request. Protected by the Resilience4J circuit breaker
(Day 38).

## Asynchronous: Kafka
Student registration publishes to `student-events`; marks-service
consumes independently, so registration succeeds even if marks-service
is temporarily down (events wait in the topic). See Day 38.
