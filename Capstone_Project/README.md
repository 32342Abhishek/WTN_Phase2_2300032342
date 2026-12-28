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

## How to run (Windows laptop)

Prerequisites: JDK 17, Maven 3.9+, Node.js 20. **No MySQL needed** — demo mode
uses in-memory H2 with seeded data (24 products, demo users, a sample order).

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
- **Admin:** dashboard stats, product add/edit/delete, inventory stock update
  with low-stock alerts, order management.
- **Backend:** JWT auth with BCrypt passwords and CUSTOMER/ADMIN roles,
  JPA + validation + global exception handling, Swagger/OpenAPI, Actuator
  health, Eureka discovery, API Gateway routing + CORS, seeded demo data,
  inter-service REST calls (order → inventory + delivery, delivery → order).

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

## MySQL mode (optional)

Default H2 demo needs no setup. For MySQL: run `database/mysql-init.sql`,
set `DB_USERNAME` / `DB_PASSWORD` environment variables, and start each jar
with `--spring.profiles.active=mysql`. See `database/README.md`.
Never commit real passwords.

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
- **Login fails:** use the demo accounts above; data resets on restart (H2).

## Screenshots checklist (for submission)

Home page, category/listing with filters, product detail, cart with coupon,
checkout/payment, order success, order tracking timeline (2–3 stages),
wishlist, admin dashboard, Eureka dashboard, Swagger UI of one service,
Postman login + place-order responses.
