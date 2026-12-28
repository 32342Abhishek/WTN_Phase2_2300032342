# WTN FullStack Practice

Day-wise hands-on lab exercises for **Wipro TalentNext**, built around one
running example — a **Student Management System** — so frontend concepts
connect directly to the backend REST APIs.

**Student:** Abhishek Kumar ([@32342Abhishek](https://github.com/32342Abhishek))

## Structure

| Days | Track | Topics |
| --- | --- | --- |
| [Day 01](Day-01-Spring-REST) – [Day 13](Day-13-GenAI-Backend-MiniProject) | Backend | Spring REST, Spring Data JPA, pagination/relationships/JPQL, exception handling & validation, JUnit/Mockito/MockMvc, OpenAPI, monolith → microservices, Eureka, Spring Cloud Gateway, Resilience4J, Kafka, GenAI + backend mini-project |
| [Day 14](Day-14-React-Setup) – [Day 23](Day-23-React-MiniProject) | React | Vite setup, components/JSX, props & state, events/refs/lifecycle, forms, HOC & render props, Context API & Router, nested/dynamic routing + Node.js, backend integration, mini-project |
| [Day 24](Day-24-TypeScript) – [Day 33](Day-33-Angular-Material-Dashboard) | TypeScript & Angular | TypeScript fundamentals, Angular CLI, components & data binding, directives & pipes, nested components, lifecycle, services & DI, routing & REST, forms, Angular Material dashboard |
| [Day 34](Day-34-Capstone-Setup-Architecture) – [Day 40](Day-40-Capstone-Final-Demo) | Capstone | Architecture, backend microservices, JWT security & communication, frontend, Kafka & resilience, testing & GenAI, final demo |
| [Capstone-Project](Capstone-Project) | Integrated project | Student/course/marks microservices + Eureka + API Gateway + React frontend + MySQL + Kafka + JWT + Swagger + Postman collection |

Each day folder contains runnable code, a `README.md` (objectives, exercise
checklist, exact run/test commands, expected behaviour) and a
`screenshots/` folder listing the output screenshots to capture when running
that day.

## Prerequisites

- **Backend / capstone:** JDK 17, Maven 3.9+, MySQL 8 (or Docker for the
  provided `docker-compose.yml` files), Postman for API testing
- **React:** Node.js 18+ and npm
- **TypeScript / Angular:** Node.js 18+ and npm (Angular CLI via `npx ng`)

## Quick start

Backend day (example — Day 01):

```bash
cd Day-01-Spring-REST
mvn spring-boot:run
# then test http://localhost:8080/students in Postman or with curl
```

React day (example — Day 14):

```bash
cd Day-14-React-Setup
npm install
npm run dev
```

Angular day (example — Day 25):

```bash
cd Day-25-Angular-CLI
npm install
npx ng serve
```

Capstone: follow the run order in [Capstone-Project/README.md](Capstone-Project/README.md)
(Eureka → student/course/marks services → API Gateway → frontend).

## Configuration & secrets

No real credentials are committed. Database and JWT settings are read from
environment variables (for example `DB_USERNAME`, `DB_PASSWORD`,
`JWT_SECRET`) with clearly marked local-development defaults. Change them
before running anywhere beyond your own machine. The capstone demo users
documented in its README are local-only seed accounts.

## Verification status

- React apps (Day 14–23): all 10 production builds verified; Day 21 Node
  server smoke-tested.
- TypeScript (Day 24) executed and type-checked; Angular Day 25 build
  verified, Days 26–33 reuse that scaffold and passed static checks.
- Spring Boot code (Day 01–13 and capstone services): **all 34 Maven
  projects compiled and passed `mvn test` on JDK 17** before this
  repository was pushed. JPA projects include an H2 `test` profile so
  tests need no MySQL; running the services themselves still needs the
  MySQL/Kafka/Eureka setup described in each day's README.
- Screenshots are intentionally not included: capture your own output in
  each day's `screenshots/` folder after running it.

## Submission checklist

- [x] Source code (Day 01–40 + Capstone-Project)
- [x] GitHub repository: https://github.com/32342Abhishek/WTN-FullStack-Practice
- [x] Postman collections (Day 13 and Capstone-Project/documentation)
- [x] Database SQL scripts (Day 02, Day 13, Capstone-Project/database)
- [x] Architecture diagrams (Day 07, Day 13, Day 34, Capstone-Project/documentation)
- [ ] Screenshots (capture per day — see each `screenshots/README.md`)
- [ ] Demonstration video / live demo (script in Day-40)
