/**
 * Backend base URL. Default points at the Spring Cloud Gateway route
 * (/api/students -> Student Service). If you run the Day 01-06 Spring Boot
 * app directly on port 8080 (endpoints /students), change this to
 * 'http://localhost:8080' and the service will call /students.
 */
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080/api',
};
