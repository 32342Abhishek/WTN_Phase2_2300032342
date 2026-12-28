# Integration Debugging Checklist

| Symptom | Likely cause | Check |
|---|---|---|
| Frontend network error | Gateway down / wrong port | `curl http://localhost:8080/actuator/health`; Vite proxy target in `frontend/vite.config.js` |
| 401 on every call | Token expired or `JWT_SECRET` differs between services | Re-login; compare env vars in all services |
| 403 on create/delete | Role too low | Login as faculty (create) / admin (delete); see Day 36 table |
| Service missing in Eureka | Eureka started after service, or wrong `EUREKA_URL` | http://localhost:8761; service logs for registration errors |
| Gateway 503 | Route target not registered yet | Wait for Eureka registration; check gateway route ids |
| Student created but no notification | Kafka/marks-service down | Broker on 9092; marks-service logs; topic contents (Day 38) |
| Course lookup always fallback | course-service down or breaker OPEN | Course-service health; wait 10s for HALF_OPEN |
| DB connection refused | MySQL down / wrong `DB_PASSWORD` | `docker compose ps`; `mysql -u root -p -e 'show databases;'` |
| CORS error in browser | Frontend origin not allowed | Gateway `globalcors` origins (5173/3000) |
| Duplicate email/course code 409 | Unique constraint | Use a different email/code, or update the existing record |
