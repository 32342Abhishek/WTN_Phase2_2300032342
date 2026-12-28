# Day 07 — Monolithic Architecture

## Architecture diagram

```mermaid
flowchart TB
    Client[Postman / Browser] --> App
    subgraph App["Monolith — single Spring Boot application (port 8080)"]
        direction TB
        SC[Student Module<br/>controller · service · repository]
        CC[Course Module<br/>controller · service · repository]
        MC[Marks Module<br/>controller · service · repository]
        DC[Department Module<br/>controller · service · repository]
    end
    App --> DB[(MySQL: studentdb<br/>students · courses · marks · departments)]
```

All four modules are compiled, deployed and scaled **together** as one
artifact (`day07-monolith`) and share one database.

## Module dependencies (Exercise 2)

| Module | Depends on | Why |
|---|---|---|
| Student | Department | A student's `department` must be a real department |
| Marks | Student, Course | A marks row references `studentId` and `courseId` |
| Course | Department | A course is offered by a department |
| Department | — | Standalone reference data |

In this monolith these are *in-process* dependencies: a change to the
`Student` entity can break the Marks module at compile time, and every
module must be redeployed together even for a one-line fix.

## Monolith vs microservices (Exercise 4)

| Aspect | Monolith (Day 07) | Microservices (Day 08 onwards) |
|---|---|---|
| Deployment | One artifact, one process | Each service deployed independently |
| Scaling | Scale the whole app | Scale only the hot service (e.g. Marks during results) |
| Database | One shared database, joins are easy | Database per service; data shared via APIs/events |
| Failure impact | A crash takes everything down | One service can fail while others keep working (Day 11) |
| Development | Simple to build/test locally | More moving parts: discovery (Day 09), gateway (Day 10), messaging (Day 12) |
| Technology | One stack for everything | Each service may choose its own stack |
| Best for | Small teams, early-stage products | Large systems, independent teams, uneven load |

**Takeaway:** start with a well-structured monolith (clear module
boundaries, as here); split into microservices when scaling/team
boundaries demand it — which is exactly what Day 08 does.
