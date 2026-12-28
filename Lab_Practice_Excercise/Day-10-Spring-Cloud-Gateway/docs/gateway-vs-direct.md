# Day 10 — Direct access vs Gateway access (Exercise 5)

| Aspect | Direct service access | Through API Gateway |
|---|---|---|
| URL the client knows | Every host/port: 8081, 8082, 8083 | One entry point: `http://localhost:8080/api/**` |
| Service location | Client must know where each service runs | Gateway resolves `lb://STUDENT-SERVICE` via Eureka |
| Load balancing | Client-side, per service | Gateway + LoadBalancer pick a healthy instance |
| Cross-cutting concerns | Repeated in every service/client | Centralised: routing, filters, rate limiting, auth (later days) |
| Failure handling | Client sees raw connection errors | Gateway can return a controlled response / fallback |
| Security surface | Every service port exposed | Only the gateway port needs to be public |

## Routing table used in this lab

| Gateway path | Route URI | Service receives |
|---|---|---|
| `/api/students/**` | `lb://STUDENT-SERVICE` | `/students/**` (StripPrefix=1) |
| `/api/courses/**` | `lb://COURSE-SERVICE` | `/courses/**` |
| `/api/marks/**` | `lb://MARKS-SERVICE` | `/marks/**` |

Verify both paths return the same data:

```bash
curl http://localhost:8081/students        # direct
curl http://localhost:8080/api/students    # via gateway
curl http://localhost:8080/actuator/gateway/routes
```
