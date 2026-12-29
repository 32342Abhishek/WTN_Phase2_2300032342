# WTN Phase 2 — 2300032342

Wipro TalentNext full-stack work: day-wise lab practice exercises plus the
final capstone project.

## Lab practice exercises

[`Lab_Practice_Excercise/`](Lab_Practice_Excercise/) contains the day-wise
exercises **Day 01–40** (Spring REST/JPA, testing, OpenAPI, monolith →
microservices, Eureka, API Gateway, Resilience4J, Kafka, React,
TypeScript, Angular, and the capstone build-up days) plus its
`Capstone-Project/` practice folder.

## Capstone Project — ShopKart E-Commerce Platform

[`Capstone_Project/`](Capstone_Project/) contains the final capstone:
**ShopKart — Online Shopping and E-Commerce Platform** (topic 7), with its
own original logo and deep-green/amber design identity.

- `frontend/` — React + Vite storefront and 9-tab admin panel
  (register/login with Email & Phone OTP, search/filter/sort, 360°
  product view, cart, wishlist, UPI/Card/COD checkout, delivery tracking,
  reviews).
- `backend/` — 9 Spring Boot services maintained separately from the
  frontend: Auth, Product, Cart, Order, Payment, Inventory and Delivery
  microservices + API Gateway (8080) + Eureka (8761), all backed by one
  MySQL database named `Ecommerce` with 12 service-prefixed tables.

See [`Capstone_Project/README.md`](Capstone_Project/README.md) for the
full feature list, architecture, exact Windows run steps, demo accounts,
real OTP setup, MySQL verification queries, the case-study demo script
(customer buys 3 products → pays → tracks delivery) and the screenshots
checklist.
