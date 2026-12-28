# ShopKart Backend

Spring Boot 3.3.5 / Java 17 / Spring Cloud 2023.0.3 microservices for the
ShopKart e-commerce capstone. Each service is its own Maven project
(groupId `com.wtn.shopkart`) and registers with Eureka. The API gateway is
the single entry point for the frontend.

## Services

| Service | Port | Responsibility |
| --- | --- | --- |
| eureka-server | 8761 | Service discovery |
| api-gateway | 8080 | Routing (`lb://`) + CORS for `http://localhost:5173` |
| auth-service | 8081 | Register/login, BCrypt passwords, JWT (HS256) |
| product-service | 8082 | Catalog (24 seeded products), categories, reviews |
| cart-service | 8083 | Cart + wishlist |
| order-service | 8084 | Orders; calls inventory + delivery on placement |
| payment-service | 8085 | Payments (card ending `0000` declines), refunds |
| inventory-service | 8086 | Stock per product, low-stock list |
| delivery-service | 8087 | Shipments and tracking events, order-status sync |

## Run locally (H2, zero setup)

Build everything:

```bash
mvn clean package -DskipTests
```

Then start in this order (each in its own terminal):

```bash
java -jar eureka-server/target/eureka-server-1.0.0.jar
java -jar auth-service/target/auth-service-1.0.0.jar
java -jar product-service/target/product-service-1.0.0.jar
java -jar cart-service/target/cart-service-1.0.0.jar
java -jar order-service/target/order-service-1.0.0.jar
java -jar payment-service/target/payment-service-1.0.0.jar
java -jar inventory-service/target/inventory-service-1.0.0.jar
java -jar delivery-service/target/delivery-service-1.0.0.jar
java -jar api-gateway/target/api-gateway-1.0.0.jar
```

Or run one service during development with `mvn spring-boot:run` inside its folder.

- Eureka dashboard: http://localhost:8761
- Gateway: http://localhost:8080 (e.g. `GET /api/products`)
- Swagger UI per business service: `http://localhost:<port>/swagger-ui.html`
- H2 console per business service: `http://localhost:<port>/h2-console`
  (JDBC URL `jdbc:h2:mem:<service>db`, user `sa`, empty password)

## Demo accounts (seeded)

- Admin: `admin@shopkart.in` / `admin123`
- Customer: `customer@shopkart.in` / `customer123` (has seeded order `SK100001`, status SHIPPED)

## MySQL profile

Each business service ships `application-mysql.properties`. Set
`DB_USERNAME` / `DB_PASSWORD` and start with `--spring.profiles.active=mysql`;
a `shopkart_<service>` database is created automatically.

## Environment variables

- `JWT_SECRET` - HS256 signing secret for auth-service (dev default provided, min 32 chars)
- `INVENTORY_URL` (default `http://localhost:8086`), `DELIVERY_URL` (default `http://localhost:8087`) - used by order-service
- `ORDER_URL` (default `http://localhost:8084`) - used by delivery-service

## Docker

Every service has a `Dockerfile` (Eclipse Temurin 17 JRE) that copies the
built jar: `docker build -t shopkart/<service> <service>/` after `mvn package`.

## Main APIs (via gateway on :8080)

- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/users`
- Products: `GET /api/products?search=&category=&minPrice=&maxPrice=&minRating=&sort=priceAsc|priceDesc|rating|popularity`,
  `GET/POST/PUT/DELETE /api/products/{id}`, `GET/POST /api/categories`,
  `GET/POST /api/products/{id}/reviews`
- Cart: `GET /api/cart/{userId}`, `POST /api/cart`, `PUT/DELETE /api/cart/{id}`,
  `DELETE /api/cart/user/{userId}`, `GET /api/wishlist/{userId}`, `POST /api/wishlist`, `DELETE /api/wishlist/{id}`
- Orders: `POST /api/orders`, `GET /api/orders`, `GET /api/orders/{id}`,
  `GET /api/orders/user/{userId}`, `PUT /api/orders/{id}/status`, `PUT /api/orders/{id}/cancel`
- Payments: `POST /api/payments`, `GET /api/payments`, `GET /api/payments/order/{orderId}`,
  `GET /api/payments/user/{userId}`, `POST /api/payments/{id}/refund`
- Inventory: `GET /api/inventory`, `GET/PUT /api/inventory/product/{productId}`,
  `POST /api/inventory/reduce`, `POST /api/inventory/restore`, `GET /api/inventory/low-stock`
- Delivery: `POST /api/delivery`, `GET /api/delivery`, `GET /api/delivery/order/{orderId}`,
  `PUT /api/delivery/order/{orderId}/advance`
