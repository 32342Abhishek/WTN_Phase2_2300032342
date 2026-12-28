# Eureka Server

Wipro TalentNext — Backend Hands-On Lab (Student Management System).

## Objectives
- Service registry: microservices register here and discover each other by name.

## Exercises covered
- [x] Eureka Discovery Server on port 8761
- [x] Dashboard at http://localhost:8761

## Prerequisites
- JDK 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)

## How to run
```bash
mvn spring-boot:run
# then open http://localhost:8761
```

## Endpoints and sample requests
Dashboard: **http://localhost:8761** — registered instances appear under *Instances currently registered with Eureka*.

Responses shown are the *expected* shape from the code — run the requests
yourself (Postman or curl) and compare. IDs and timestamps will differ.

## Screenshots
See `screenshots/README.md` for exactly what to capture after a successful run.

Start this **before** the client services.
