# Screenshots to capture — Day 12 — Kafka

Do not add stock or edited images. Run the project yourself, then save your own
screenshots in this folder using the names below so the evaluator can follow
the execution in order.

1. **01-docker-compose-up.png** — `docker compose up -d` with kafka/zookeeper/mysql running (`docker compose ps`)
2. **02-topic-list.png** — kafka-topics --list showing student-events
3. **03-producer-log.png** — Student Service log: Published ... to topic student-events
4. **04-consumer-log.png** — Marks Service log: Received student registration event
5. **05-marks-created.png** — GET /marks/student/1 showing the PENDING record
6. **06-tests.png** — `mvn test` BUILD SUCCESS in both services

Tip: keep the terminal/Postman request and the response visible in the same
shot where possible, and crop out any passwords or tokens.
