# Backend Phase Notes

## Layering (same in every service)
`controller` (REST + Swagger annotations + `@Valid`) ->
`service` (business rules, transactions) ->
`repository` (Spring Data JPA) -> `model` (JPA entity).
DTO records (`dto/`) are the API contract; entities are never exposed
directly. `GlobalExceptionHandler` (`@RestControllerAdvice`) maps
not-found -> 404, duplicate -> 409, validation -> 400 with field
details, access denied -> 403, anything else -> 500, always in the
same `ApiError` JSON shape.

## Validation rules
- Student: name/department required, valid email, marks 0-100.
- Course: code/name/department required, credits 1-10, duration >= 1 week.
- Marks: student id + subject required, obtained >= 0 and <= max marks
  (checked in the service), grade derived from percentage.

## Database notes
`spring.jpa.hibernate.ddl-auto=update` creates tables on first start;
`database/schema.sql` is the explicit design. Each service connects to
its own schema (`studentdb`/`coursedb`/`marksdb`) so services can be
deployed and scaled independently.
