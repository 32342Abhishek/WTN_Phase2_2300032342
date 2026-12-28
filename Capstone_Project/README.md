# ShopKart — Online Shopping and E-Commerce Platform (Capstone Project)

A real-world style e-commerce application (like Amazon / Flipkart) built with
**React + Spring Boot microservices**. Customers can browse products, search and
filter, manage cart and wishlist, place orders, make payments and track
deliveries through every stage. An admin panel manages products, inventory
and orders.

> Topic 7: Online Shopping and E-Commerce Platform — Customer Registration and
> Login, Product and Category Management, Product Search and Filtering,
> Shopping Cart, Wishlist, Order Placement, Payment Processing, Inventory
> Management, Order Tracking and Reviews.
> Microservices: AuthService, ProductService, CartService, OrderService,
> PaymentService, InventoryService, DeliveryService (+ API Gateway, Eureka).

## Folder structure

```
Capstone_Project/
  frontend/          React 18 + Vite (ShopKart storefront + admin panel)
  backend/           9 Spring Boot projects (7 microservices + gateway + Eureka)
  database/          MySQL init + schema documentation
  documentation/     Architecture, API list, Postman collection
  docker-compose.yml Optional Docker run
  build-all.ps1      Windows: build all backend jars
  run-all.ps1        Windows: run all backend services (own windows)
  build-all.sh / run-all.sh   Linux/macOS equivalents
```

## Demo accounts (seeded automatically)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@shopkart.in` | `admin123` |
| Customer | `customer@shopkart.in` | `customer123` |

You can also **register manually** as a Customer or as an Admin from the
Register page (see "Registration, OTP and Admin control" below). Demo admin
registration code: **`SHOPKART-ADMIN-2026`** (change it via the
`ADMIN_REGISTRATION_CODE` environment variable — college demo only).

## How to run (Windows laptop)

Prerequisites: JDK 17, Maven 3.9+, Node.js 20, **MySQL 8 running**.
The backend connects to MySQL by default (one database per service, e.g.
`shopkart_productdb`; databases + tables are auto-created and demo data —
24 products with real photos, demo users, a sample order — is seeded only
when tables are empty).

**One-time MySQL setup:** set your MySQL root password as an environment
variable (never commit it), then close/reopen PowerShell:
```powershell
[Environment]::SetEnvironmentVariable("DB_PASSWORD", "your-mysql-password", "User")
```
Make sure the MySQL service is Running (Services app -> MySQL80).
No MySQL? Start each jar with `--spring.profiles.active=demo` for the old
in-memory H2 demo mode (data resets on restart).

### 1. Build backend (one time, takes a few minutes)
Open PowerShell in this `Capstone_Project` folder:
```powershell
.\build-all.ps1
```
Wait for `BUILD SUCCESS`.

### 2. Run backend
```powershell
.\run-all.ps1
```
This opens one window per service. Wait about 1 minute, then open
http://localhost:8761 (Eureka) — you should see all services registered.
Keep those windows open while demoing.

### 3. Run frontend (new PowerShell window)
```powershell
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** — ShopKart home page.

> Tip: even if the backend is not running, the frontend still opens in
> "Offline demo mode" with the full catalog, cart, checkout and tracking
> working locally. The header shows the service status. For the full
> microservices demo/screenshots, run the backend as above.

## Services and ports

| Service | Port | URL |
|---|---|---|
| Frontend | 5173 | http://localhost:5173 |
| API Gateway | 8080 | http://localhost:8080/actuator/health |
| Eureka Server | 8761 | http://localhost:8761 |
| AuthService | 8081 | http://localhost:8081/swagger-ui.html |
| ProductService | 8082 | http://localhost:8082/swagger-ui.html |
| CartService | 8083 | http://localhost:8083/swagger-ui.html |
| OrderService | 8084 | http://localhost:8084/swagger-ui.html |
| PaymentService | 8085 | http://localhost:8085/swagger-ui.html |
| InventoryService | 8086 | http://localhost:8086/swagger-ui.html |
| DeliveryService | 8087 | http://localhost:8087/swagger-ui.html |

All frontend API calls go through the gateway: `http://localhost:8080/api/...`
See `documentation/api-list.md` and the Postman collection in `documentation/`.

## Case study walkthrough (customer buys 3 products, pays, tracks delivery)

1. Open http://localhost:5173 and **Login** as `customer@shopkart.in` / `customer123`.
2. Click **"Demo: Buy 3 products"** on the home page (adds Wireless Earbuds,
   Yoga Mat and Atomic Habits book) — or add any 3 products yourself.
3. Open **Cart**, check price details, try coupon `FIRST10`, click **Place Order**.
4. Fill the delivery address, choose **UPI** (any UPI id like `name@okbank`)
   or Card (any 16-digit number; a card ending `0000` simulates a failed
   payment) or Cash on Delivery, then **Pay / Place Order**.
5. On the success page click **Track Order**. You will see the tracking
   timeline: Order Placed → Confirmed → Shipped → Out for Delivery → Delivered.
6. Click **"Simulate delivery update"** to advance the delivery stage by stage
   (this calls DeliveryService) and watch the timeline + order status update.
7. Also try: search bar suggestions, category filters, wishlist heart,
   product reviews, and login as admin to open the **Admin Panel**
   (add/edit products, update stock, advance orders).

## Features

- **Storefront:** hero carousel, category tiles, Deals of the Day with
  countdown, product rails, search with live suggestions, filters
  (category/price/rating/brand/discount/in-stock), sorting, product detail
  with offers, pincode delivery check, reviews, similar products.
- **Shopping:** cart with quantity steppers, coupons (`FIRST10`, `FESTIVE20`,
  `FREESHIP`), wishlist, checkout with saved addresses, UPI/Card/COD payment,
  order success, order history, cancel order, delivery tracking timeline.
- **Admin (full control, 9 tabs):** Dashboard (users/products/orders/
  revenue/low-stock), Products (add/edit/delete with image-URL preview),
  Categories (add/rename/delete), Inventory (stock update + low-stock
  alerts), Orders (status change/cancel), Payments (all transactions),
  Delivery (advance stages), Users (change role, activate/deactivate,
  delete), Reviews (view/delete).
- **Accounts:** manual registration as Customer **or Admin** (admin needs
  the admin secret code), email OTP verification on registration, and
  "Login with OTP" — see next section.
- **Real product photos** for all 24 products + category/hero banners
  (Pexels CDN; credits in `documentation/image-credits.md`).
- **MySQL by default** (database per microservice), H2 `demo` profile fallback.
- **Backend:** JWT auth with BCrypt passwords and CUSTOMER/ADMIN roles,
  JPA + validation + global exception handling, Swagger/OpenAPI, Actuator
  health, Eureka discovery, API Gateway routing + CORS, seeded demo data,
  inter-service REST calls (order → inventory + delivery, delivery → order).

## Registration, OTP and Admin control

**Register manually:** open **Register**, choose **Register as Customer** or
**Register as Admin**, fill name/email/phone/password. Admin registration
also asks for the **Admin Secret Code** (demo: `SHOPKART-ADMIN-2026`; set
your own with env `ADMIN_REGISTRATION_CODE`). After submitting you get an
**OTP screen** (6 boxes, resend timer) — enter the OTP to verify and you are
logged in (admins land on the Admin panel). Accounts cannot log in before
OTP verification. **Login** has two tabs: password login and
**Login with OTP** (email -> OTP -> logged in).

**Where does the OTP go?** With SMTP configured it is emailed for real.
Without SMTP (default), the backend runs in honest **demo mode**: the OTP is
shown on the OTP screen in a labelled demo banner and printed in the
auth-service console. To send real email OTPs via Gmail:
1. Enable 2-Step Verification on the Gmail account, create an **App Password**
   (Google Account -> Security -> App passwords).
2. Set environment variables and restart auth-service:
   `MAIL_HOST=smtp.gmail.com`, `MAIL_PORT=587`, `MAIL_USERNAME=you@gmail.com`,
   `MAIL_PASSWORD=<16-char app password>`.
OTP rules: 6 digits, stored hashed, expires in 5 minutes, max 5 attempts.

**Admin control everything:** login as admin -> **Admin** panel with tabs
Dashboard | Products | Categories | Inventory | Orders | Payments |
Delivery | Users | Reviews. Non-admins do not see the Admin link.

## MySQL connection

Default JDBC URL per service (example product-service):
`jdbc:mysql://localhost:3306/shopkart_productdb?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true`
with username `${DB_USERNAME:root}` and password from `DB_PASSWORD` env var.
Databases: `shopkart_authdb`, `shopkart_productdb`, `shopkart_cartdb`,
`shopkart_orderdb`, `shopkart_paymentdb`, `shopkart_inventorydb`,
`shopkart_deliverydb`. Tables are created by Hibernate (`ddl-auto=update`);
seeders run only when tables are empty, and old placeholder product images
in an existing database are auto-updated to the real photos on restart.

Verify in **MySQL Workbench**:
```sql
SHOW DATABASES;
USE shopkart_productdb;
SHOW TABLES;
SELECT id, name, price, stock FROM products;
USE shopkart_authdb;
SELECT id, name, email, role, email_verified FROM users;
```
More detail: `database/README.md`.

## Architecture

```
React Frontend (5173)
        |
        v
API Gateway (8080) ---- Eureka Server (8761)
        |
        +-- AuthService (8081)       +-- OrderService (8084)
        +-- ProductService (8082)    +-- PaymentService (8085)
        +-- CartService (8083)       +-- InventoryService (8086)
                                     +-- DeliveryService (8087)
```
More detail: `documentation/architecture.md`.

## H2 demo profile (no MySQL)

If MySQL is unavailable, start each jar with `--spring.profiles.active=demo`
to use in-memory H2 with seeded data (resets on restart). See
`database/README.md`. Never commit real passwords.

## Docker (optional)

```bash
mvn -f backend/pom.xml clean package -DskipTests   # jars needed by Dockerfiles
docker compose up --build
```
Frontend on http://localhost:5173, gateway on 8080, Eureka on 8761.

## Troubleshooting

- **Port already in use:** an old service window is still open — close it, or
  find the process: `netstat -ano | findstr :8080`, then `taskkill /PID <pid> /F`.
- **Frontend shows "Offline demo mode":** backend/gateway is not up yet.
  Check http://localhost:8080/actuator/health and Eureka http://localhost:8761,
  wait a minute after starting services, then refresh.
- **Eureka shows fewer services:** services register after ~30–60 seconds.
  Check each service window for `Started ...Application`.
- **Maven build fails first time:** check internet connection (dependencies
  download from Maven Central) and run `.\build-all.ps1` again.
- **Login fails:** use the demo accounts above. New accounts must verify the
  OTP first; deactivated accounts cannot login (admin can reactivate).
- **Backend fails to start / "Access denied for user 'root'":** MySQL is not
  running, or `DB_PASSWORD` env var is not set / wrong. `run-all.ps1` warns
  if it is missing. Fix the env var, reopen PowerShell, run again.
- **OTP not received by email:** SMTP is not configured, so demo mode shows
  the OTP on screen + auth-service console (see OTP section).

## Screenshots checklist (for submission)

Home page with real product photos, category/listing with filters, product
detail, cart with coupon, checkout/payment, order success, order tracking
timeline (2–3 stages), wishlist, **Register as Admin page**, **OTP
verification screen**, Login with OTP tab, admin dashboard + Users tab +
Payments tab, Eureka dashboard, **MySQL Workbench tables**
(`shopkart_productdb.products`, `shopkart_authdb.users`), Swagger UI of one
service, Postman login + place-order responses.
