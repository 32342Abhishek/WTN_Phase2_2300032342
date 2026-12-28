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
| auth-service | 8081 | Register as CUSTOMER/ADMIN (admin code), email OTP verify + login-OTP, BCrypt, JWT (HS256), admin user management |
| product-service | 8082 | Catalog (24 seeded products), categories, reviews |
| cart-service | 8083 | Cart + wishlist |
| order-service | 8084 | Orders; calls inventory + delivery on placement |
| payment-service | 8085 | Payments (card ending `0000` declines), refunds |
| inventory-service | 8086 | Stock per product, low-stock list |
| delivery-service | 8087 | Shipments and tracking events, order-status sync |

## Run locally (MySQL by default)

All 7 business services connect to MySQL by default and share **one single
database named `Ecommerce`** (auto-created via
`createDatabaseIfNotExist=true`). Services stay separated inside it by
service-prefixed table names, and each service only touches its own tables:

| Service | Tables in `Ecommerce` |
| --- | --- |
| auth-service | `auth_users` (OTP fields are columns in this table) |
| product-service | `product_categories`, `product_products`, `product_reviews` |
| cart-service | `cart_items`, `cart_wishlist_items` |
| order-service | `order_orders`, `order_order_items` |
| payment-service | `payment_payments` |
| inventory-service | `inventory_items` |
| delivery-service | `delivery_shipments`, `delivery_events` |

Ensure MySQL 8 is running and set `DB_PASSWORD` (and optionally
`DB_USERNAME`, default `root`). The old per-service databases
(`shopkart_authdb`, `shopkart_productdb`, ...) are no longer used and can be
dropped/ignored; `Ecommerce` seeds fresh demo data (incl. demo accounts) on
first startup, and previously registered users do not carry over.
No MySQL? add `--spring.profiles.active=demo` to each java -jar command
for in-memory H2.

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
- H2 console (demo profile only): `http://localhost:<port>/h2-console`
  (JDBC URL `jdbc:h2:mem:<service>db`, user `sa`, empty password)

## Demo accounts (seeded)

- Admin: `admin@shopkart.in` / `admin123`
- Customer: `customer@shopkart.in` / `customer123` (has seeded order `SK100001`, status SHIPPED)

## Database profiles

Default = MySQL, single shared `Ecommerce` database with service-prefixed
tables (see above). `--spring.profiles.active=demo` = H2 in-memory (per
service, unchanged). `application-mysql.properties` is kept with the same
MySQL settings. Seeders are idempotent (each seeds only when its own tables
are empty); existing placeholder product images are migrated to real photo
URLs on startup.

## Environment variables

- `DB_USERNAME` / `DB_PASSWORD` - MySQL credentials (password never committed)
- `ADMIN_REGISTRATION_CODE` - code required to register as ADMIN (demo default `SHOPKART-ADMIN-2026`)
- `MAIL_HOST` / `MAIL_PORT` / `MAIL_USERNAME` / `MAIL_PASSWORD` - SMTP for real OTP email; unset = demo mode (OTP shown in UI + console)
- `JWT_SECRET` - HS256 signing secret for auth-service (dev default provided, min 32 chars)
- `INVENTORY_URL` (default `http://localhost:8086`), `DELIVERY_URL` (default `http://localhost:8087`) - used by order-service
- `ORDER_URL` (default `http://localhost:8084`) - used by delivery-service

## Docker

Every service has a `Dockerfile` (Eclipse Temurin 17 JRE) that copies the
built jar: `docker build -t shopkart/<service> <service>/` after `mvn package`.

## Main APIs (via gateway on :8080)

- Auth: `POST /api/auth/register` (role + adminCode, sends OTP), `POST /api/auth/verify-otp`,
  `POST /api/auth/resend-otp`, `POST /api/auth/login`, `POST /api/auth/login-otp/request`,
  `POST /api/auth/login-otp/verify`, `GET /api/auth/users`,
  `PUT /api/auth/users/{id}/role`, `PUT /api/auth/users/{id}/active`, `DELETE /api/auth/users/{id}`
- Products: `GET /api/products?search=&category=&minPrice=&maxPrice=&minRating=&sort=priceAsc|priceDesc|rating|popularity`,
  `GET/POST/PUT/DELETE /api/products/{id}`, `GET/POST /api/categories`,
  `GET/POST /api/products/{id}/reviews`, `GET /api/reviews`, `DELETE /api/reviews/{id}`,
  `PUT/DELETE /api/categories/{id}`
- Cart: `GET /api/cart/{userId}`, `POST /api/cart` (alias `POST /api/cart/items`), `PUT/DELETE /api/cart/{id}`,
  `DELETE /api/cart/user/{userId}`, `GET /api/wishlist/{userId}`, `POST /api/wishlist`, `DELETE /api/wishlist/{id}`
- Orders: `POST /api/orders`, `GET /api/orders`, `GET /api/orders/{id}`,
  `GET /api/orders/user/{userId}`, `PUT /api/orders/{id}/status`, `PUT /api/orders/{id}/cancel`
- Payments: `POST /api/payments`, `GET /api/payments`, `GET /api/payments/order/{orderId}`,
  `GET /api/payments/user/{userId}`, `POST /api/payments/{id}/refund`
- Inventory: `GET /api/inventory`, `GET/PUT /api/inventory/product/{productId}`,
  `POST /api/inventory/reduce`, `POST /api/inventory/restore`, `GET /api/inventory/low-stock`
- Delivery: `POST /api/delivery`, `GET /api/delivery`, `GET /api/delivery/order/{orderId}`,
  `PUT /api/delivery/order/{orderId}/advance`
