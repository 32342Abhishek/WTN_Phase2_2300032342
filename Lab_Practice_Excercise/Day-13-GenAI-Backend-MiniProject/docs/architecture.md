# Backend Mini-Project Architecture

```mermaid
flowchart TB
    Client[Postman / Browser] --> GW[API Gateway :8080]
    GW -->|/api/students/**| SS[Student Service :8081]
    GW -->|/api/courses/**| CS[Course Service :8082]
    GW -->|/api/marks/**| MS[Marks Service :8083]
    SS -->|OpenFeign + LoadBalancer<br/>Resilience4J circuit breaker| CS
    SS -->|student-events| K[(Kafka)]
    K -->|consume registration| MS
    SS --> SDB[(MySQL studentdb)]
    CS --> CDB[(MySQL coursedb)]
    MS --> MDB[(MySQL marksdb)]
    SS -.register.-> EU[Eureka Server :8761]
    CS -.register.-> EU
    MS -.register.-> EU
    GW -.discover.-> EU
```

- **Swagger UI:** http://localhost:8081/swagger-ui.html (Student Service)
- **Eureka dashboard:** http://localhost:8761
- **Gateway routes:** http://localhost:8080/actuator/gateway/routes
- **Circuit breaker:** http://localhost:8081/actuator/circuitbreakers
