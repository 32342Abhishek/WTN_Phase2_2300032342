# ShopKart — Online Shopping and E-Commerce Platform

ShopKart is a full-stack e-commerce capstone built with **React (Vite)** on
the frontend and **9 Spring Boot services** (7 microservices + API Gateway +
Eureka service discovery) on the backend, backed by a **single MySQL
database named `Ecommerce`**. Customers register and verify with an OTP,
browse and search a 24-product catalog, use cart and wishlist, check out
with UPI / Card / Cash on Delivery, and track delivery stage by stage.
Admins get a 9-tab control panel for the whole store.

> **Capstone topic 7 — Online Shopping and E-Commerce Platform:**
> customer registration and login, product and category management, product
> search and filtering, shopping cart, wishlist, order placement, payment
> processing, inventory management, order/delivery tracking and reviews.
> Microservices: Auth, Product, Cart, Order, Payment, Inventory, Delivery
> (+ API Gateway, Eureka).

## Live UI & contact

- **Live UI:** https://32342abhishek.github.io/WTN_Phase2_2300032342/
  (deployed to GitHub Pages by GitHub Actions on every push to `main` that
  touches `frontend/`). The public Pages site is the storefront UI running
  on its bundled fallback catalog so anyone can browse it; the real
  backend, MySQL database, OTP verification and payment flows run with the
  Spring Boot services on a laptop (steps below) or a cloud backend.
- **Contact:** Email: [abhishek842634@gmail.com](mailto:abhishek842634@gmail.com) ·
  Phone: [+91 9142552982](tel:+919142552982) · Bengaluru, India

## ShopKart's own identity

ShopKart has its **own original brand identity** — it is not a copy of any
existing shopping site:

- **Logo:** an original shopping-bag mark with an "S" cut into the bag and
  an amber accent dot (also used as the browser favicon).
- **Colours:** deep green `#0a5c4b` as the primary brand colour with amber
  `#f2a007` accents, a clean **white header**, and a **dark-green footer**.
- **Typography:** Plus Jakarta Sans for headings, Inter for body text.
- Split-layout login/register pages with a deep-green brand panel, rounded
  product cards, and consistent spacing/padding on every page — home,
  listing, product, cart, checkout, orders, login, register and admin.

Brand names in the catalog (Apple, HP, boAt, Sony, Nike, Philips, JBL,
Levi's, Lakmé, …) are used for demo-catalog identification only. ShopKart
is an original store brand for this capstone and is **not affiliated with
Flipkart, Amazon, or any product brand** shown. Image credits:
[`documentation/image-credits.md`](documentation/image-credits.md).

## Features

**Storefront**

- Home page with animated hero/offers, category tiles, brand strip, deals
  and product rails.
- Search with live suggestions; listing page with filters (category, price,
  rating, brand, discount, in-stock, assured, free delivery) and sorting
  (popularity, price low→high, price high→low, rating, discount).
- Product detail with real matching product photos, offers, highlights,
  specifications, pincode delivery check, ratings & reviews, similar and
  recently-viewed products.
- **All-angles product gallery:** Front / Back / Left Side / Right Side /
  Top-Detail / 360° drag preview thumbnails with swipe, arrows, keyboard,
  hover/tap zoom and an angle counter (simulated from product photos — see
  Limitations). The **last gallery image is a designed specification
  sheet** (brand header, key-feature tiles, grouped specs — e.g. phone
  display/camera/battery/chip), also reachable from the "Specs" thumbnail;
  the same full specifications, About and warranty/delivery/returns appear
  below the gallery. Specs for all 24 products are stored as JSON in
  `product_products.specifications` (seeded on startup, editable in Admin)
  with a bundled frontend fallback for older database rows.

**Shopping**

- Cart with quantity steppers and coupons (`FIRST10`, `FESTIVE20`,
  `FREESHIP`); wishlist with move-to-cart.
- Checkout with saved addresses and **UPI / Credit-Debit Card / Cash on
  Delivery** payment options. Card/UPI payments are confirmed with a
  **bank-style payment OTP** (email or phone, 6 digits, 5-minute expiry)
  before the order is placed; COD needs no OTP.
- **Razorpay gateway (test mode)** when `RAZORPAY_KEY_ID` /
  `RAZORPAY_KEY_SECRET` are set: real Razorpay checkout (UPI, cards,
  netbanking, wallets) with server-side signature verification — see
  [Real payments](#real-payments-payment-otp--razorpay).
- Order placement creates the order, reduces inventory, creates the
  delivery shipment and records the payment. **Email notifications**
  (order invoice, payment success, delivery updates) are sent via SMTP
  when configured.
- **Live order tracking:** the orders page auto-refreshes every 10
  seconds with a "Live updates" indicator, so delivery-stage changes
  appear without reloading.
- My Orders + order detail with a delivery-tracking timeline:
  **Order Placed → Confirmed → Shipped → Out for Delivery → Delivered**,
  plus cancel order (before shipping) and buy-again.
- Post a review (star rating + comment) on any product.

**Accounts & OTP**

- Manual registration as **Customer** or **Admin** (admin needs the admin
  registration code), with OTP verification on the channel you choose:
  **Email OTP** or **Phone OTP**.
- Login with three tabs: **Password | Email OTP | Phone OTP**.
- OTPs are 6 digits, stored hashed, valid 5 minutes, max 5 attempts, with
  a 60-second resend cooldown. Unverified accounts cannot log in until
  they verify; deactivated accounts cannot log in.
- Real OTP delivery via Gmail SMTP (email) and MSG91/Twilio (SMS) when
  configured — see [Real OTP setup](#real-otp-setup-email--phone).

**Admin panel (9 tabs)**

Dashboard (users/products/orders/revenue/low-stock) · Products
(add/edit/delete with image preview) · Categories (add/rename/delete) ·
Inventory (stock update + low-stock alerts) · Orders (status change /
cancel) · Payments (all transactions) · Delivery (advance stages) ·
Users (change role, activate/deactivate, delete) · Reviews (view/delete).

**Backend**

- JWT issued on login/OTP-verify, BCrypt password hashing, CUSTOMER/ADMIN
  roles, JPA + bean validation + global exception handling.
- Eureka service discovery, API Gateway routing + CORS, Swagger/OpenAPI
  per service, Actuator health.
- Inter-service REST calls: order → inventory (reduce stock) + delivery
  (create shipment); delivery advance → order status sync; admin order
  status change/cancel → delivery shipment sync.
- Demo data (24 real-brand products, demo users, sample order/payment/
  shipment/inventory/reviews) is seeded automatically, only into empty
  tables.

## Architecture

```mermaid
flowchart TD
    FE["React Frontend<br/>localhost:5173"] --> GW["API Gateway<br/>8080"]
    GW -. "discovers via" .-> EU["Eureka Server<br/>8761"]
    GW --> AUTH["Auth Service<br/>8081"]
    GW --> PROD["Product Service<br/>8082"]
    GW --> CART["Cart Service<br/>8083"]
    GW --> ORD["Order Service<br/>8084"]
    GW --> PAY["Payment Service<br/>8085"]
    GW --> INV["Inventory Service<br/>8086"]
    GW --> DEL["Delivery Service<br/>8087"]
    ORD -- "reduce stock" --> INV
    ORD -- "create shipment" --> DEL
    DEL -- "sync order status" --> ORD
    AUTH --> DB[("MySQL: Ecommerce<br/>13 service-prefixed tables")]
    PROD --> DB
    CART --> DB
    ORD --> DB
    PAY --> DB
    INV --> DB
    DEL --> DB
```

All frontend API calls go through the gateway (`http://localhost:8080/api/…`).
More detail: [`documentation/architecture.md`](documentation/architecture.md)
and [`documentation/api-list.md`](documentation/api-list.md) (Postman
collection: `documentation/ShopKart-Postman-Collection.json`).

## Services and ports

| Service | Port | URL |
|---|---|---|
| Frontend (React + Vite) | 5173 | http://localhost:5173 |
| API Gateway | 8080 | http://localhost:8080/actuator/health |
| Eureka Server | 8761 | http://localhost:8761 |
| Auth Service | 8081 | http://localhost:8081/swagger-ui.html |
| Product Service | 8082 | http://localhost:8082/swagger-ui.html |
| Cart Service | 8083 | http://localhost:8083/swagger-ui.html |
| Order Service | 8084 | http://localhost:8084/swagger-ui.html |
| Payment Service | 8085 | http://localhost:8085/swagger-ui.html |
| Inventory Service | 8086 | http://localhost:8086/swagger-ui.html |
| Delivery Service | 8087 | http://localhost:8087/swagger-ui.html |

## Database — one MySQL database, 13 tables

Every service connects to the **same MySQL database `Ecommerce`**
(auto-created on first start). Tables are separated by service prefix, so
in MySQL Workbench you see each microservice's tables grouped under one
database:

| Microservice | Tables inside `Ecommerce` |
|---|---|
| Auth Service | `auth_users` (OTP fields are columns here) |
| Product Service | `product_categories`, `product_products`, `product_reviews` |
| Cart Service | `cart_items`, `cart_wishlist_items` |
| Order Service | `order_orders`, `order_order_items` |
| Payment Service | `payment_payments`, `payment_otps` |
| Inventory Service | `inventory_items` |
| Delivery Service | `delivery_shipments`, `delivery_events` |

JDBC URL (same for every service):
`jdbc:mysql://localhost:3306/Ecommerce?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true`
with username `${DB_USERNAME:root}` and the password taken from the
`DB_PASSWORD` environment variable (never committed). Tables are created
by Hibernate (`ddl-auto=update`); seeders run only when their tables are
empty. Older `shopkart_*db` databases from a previous version can be
ignored or dropped — data seeds fresh in `Ecommerce`, so accounts
registered in the old databases do not carry over (demo accounts re-seed).
Schema notes: [`database/README.md`](database/README.md).

## Folder structure

Frontend and backend are maintained separately:

```
Capstone_Project/
  frontend/                  React 18 + Vite storefront + admin panel
    src/
      api.js                 Axios client (gateway base URL, JWT header)
      context/StoreContext.jsx  App state + API flows (auth/OTP/cart/orders)
      components/            Header/footer/logo, OTP screen, 360 viewer
      pages/                 Home, Shop (listing+detail), Account, Admin
      data/catalog.js        Bundled 24-product catalog (offline fallback)
    public/products/         Local fallback product images
  backend/                   9 Spring Boot projects (Maven multi-module)
    eureka-server/           Service discovery (8761)
    api-gateway/             Routing + CORS (8080)
    auth-service/            Register/login/OTP, JWT, users (8081)
    product-service/         Products, categories, reviews (8082)
    cart-service/            Cart + wishlist (8083)
    order-service/           Orders + status flow (8084)
    payment-service/         Payments, payment OTP, Razorpay (8085)
    inventory-service/       Stock + low-stock (8086)
    delivery-service/        Shipments + tracking stages (8087)
  database/                  MySQL init + schema documentation
  documentation/             Architecture, API list, Postman, otp-setup.md
  start-shopkart.ps1 / stop-shopkart.ps1  ONE-command start/stop (recommended)
  build-all.ps1 / run-all.ps1    Windows build + run scripts (manual route)
  build-all.sh  / run-all.sh     Linux/macOS equivalents
  docker-compose.yml         Optional Docker run
```

## Prerequisites

- **JDK 17** and **Maven 3.9+** (`java -version`, `mvn -version`)
- **Node.js 20+** with npm (`node -version`)
- **MySQL 8** installed and running (default database; an H2 demo profile
  exists if you have no MySQL — see Troubleshooting)
- Git, and internet for the first Maven/npm dependency download

## How to run (Windows)

### Quick start — ONE command (recommended)

From the `Capstone_Project` folder, in PowerShell:

```powershell
.\start-shopkart.ps1
```

That single command does everything: checks MySQL and tools, stops old
ShopKart processes, builds only what changed, starts Eureka, all 7
services, the gateway and the frontend (hidden, logs in `logs\`), waits
until every service is healthy, verifies the product API through the
gateway, prints an UP/DOWN status table and opens
**http://localhost:5173** in the browser. Repeat runs are fast because
unchanged jars and installed frontend dependencies are reused.

Stop everything with:

```powershell
.\stop-shopkart.ps1
```

One-time prerequisites: Java 17, Maven, Node.js, MySQL running, and
`DB_PASSWORD` set (step 1 below). If PowerShell blocks the script once,
run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. The manual
step-by-step route below still works if you prefer it.

### 0. Get the code

First time:

```powershell
git clone https://github.com/32342Abhishek/WTN_Phase2_2300032342.git
cd WTN_Phase2_2300032342\Capstone_Project
```

Already cloned — pull the latest, then stop any old backend first (old
Java processes lock the jar files and the build will fail):

```powershell
cd WTN_Phase2_2300032342
git pull
cd Capstone_Project
Stop-Process -Name java -Force   # stop old services; ignore error if none running
```

### 1. One-time MySQL setup

Make sure the MySQL service is **Running** (Windows Services app →
MySQL80 → Running), and set your MySQL root password as an environment
variable — typed only in PowerShell on your laptop, never committed:

```powershell
[Environment]::SetEnvironmentVariable("DB_PASSWORD", "your-mysql-password", "User")
```

Then **close and reopen PowerShell** (new variables only load in new
windows) and go back to the `Capstone_Project` folder. You do **not**
need to create the database by hand — `Ecommerce` and all 13 tables are
created automatically on first start.

### 2. Build the backend

```powershell
.\build-all.ps1
```

Wait for `BUILD SUCCESS` (first build downloads dependencies and takes a
few minutes). If it fails with a locked-jar / "being used by another
process" error, run `Stop-Process -Name java -Force` and build again.

### 3. Run the backend

```powershell
.\run-all.ps1
```

This prints the modes (`Email OTP: REAL/DEMO`, `Phone OTP: REAL/DEMO`,
`Payment OTP: ...`, `Razorpay: TEST MODE/DISABLED`,
`Email notifications: ON/OFF`)
and opens one window per service (Eureka first). Wait about 1 minute,
then verify:

- Eureka dashboard: http://localhost:8761 — all services registered UP
- Gateway health: http://localhost:8080/actuator/health — `"status":"UP"`

Keep the service windows open while demoing.

### 4. Run the frontend (new PowerShell window)

```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. After pulling new code, press
**Ctrl+F5** in the browser once so it loads the newest page instead of a
cached old one. The footer shows **"Server connected"** when the backend
is reachable.

> If the backend is not running, the frontend still opens with the full
> catalog and local cart/checkout/tracking, and the footer shows
> **"Server unreachable"**. That mode is only a fallback — for the real
> microservices demo and screenshots, run the backend as above.

## Demo accounts (seeded automatically — demo only)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@shopkart.in` | `admin123` |
| Customer | `customer@shopkart.in` | `customer123` |

You can also register manually as a Customer or as an Admin from the
Register page. Demo admin registration code: **`SHOPKART-ADMIN-2026`**
(change it with the `ADMIN_REGISTRATION_CODE` environment variable).
These are published demo credentials for the capstone only — never reuse
them anywhere real.

## Real OTP setup (email + phone)

- **Real Email OTP:** set Gmail SMTP env vars (`MAIL_HOST=smtp.gmail.com`,
  `MAIL_PORT=587`, `MAIL_USERNAME` = your Gmail, `MAIL_PASSWORD` = a Gmail
  **App Password**, not your account password) and the OTP arrives in the
  user's inbox.
- **Real Phone OTP:** set MSG91 vars (`MSG91_AUTH_KEY`,
  `MSG91_TEMPLATE_ID`, `MSG91_SENDER_ID`) or Twilio vars
  (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`) and
  the OTP arrives by SMS. SMS is paid per message — trial
  credits/limits and (for India) DLT template approval apply.
- **Demo mode (default, nothing configured):** the OTP is shown on the
  OTP screen in a labelled banner and printed in the auth-service
  console, so registration/login still work end to end.

`run-all.ps1` prints `Email OTP: REAL/DEMO` and `Phone OTP: REAL/DEMO` at
startup (presence only, never values). After setting variables, close and
reopen PowerShell, stop the old backend
(`Stop-Process -Name java -Force`) and run `.\run-all.ps1` again.

Full step-by-step guide (Gmail 2-Step Verification → App Password,
MSG91/DLT, Twilio trial limits, troubleshooting):
**[`documentation/otp-setup.md`](documentation/otp-setup.md)**.
Secrets go **only** in environment variables on your own laptop — never
in chat, code, screenshots, or Git.

## Real payments (payment OTP + Razorpay)

- **Payment OTP (bank-style):** Card/UPI checkout asks for a 6-digit OTP
  sent to the customer's email or phone (same Gmail SMTP / MSG91 /
  Twilio configuration as login OTP) and verified server-side before the
  order is placed. Wrong OTP = payment not placed. COD is exempt, like
  real marketplaces. Unconfigured provider = labelled on-screen code.
- **Razorpay test mode:** create a Razorpay account, switch to Test
  Mode, copy the test Key Id/Secret, set `RAZORPAY_KEY_ID` /
  `RAZORPAY_KEY_SECRET` env vars on your laptop only, restart. Checkout
  then shows "Pay securely with Razorpay". Test card
  `4111 1111 1111 1111` (any future expiry/CVV), test UPI
  `success@razorpay`. Live mode needs KYC/merchant activation — never
  commit keys. Full guide:
  **[`documentation/payment-setup.md`](documentation/payment-setup.md)**.
- **Email notifications:** order invoice, payment success and delivery
  stage emails are sent automatically when `MAIL_USERNAME` /
  `MAIL_PASSWORD` are configured; failures never block an order.

### Environment variables

| Variable | Purpose |
|---|---|
| `DB_PASSWORD` | MySQL root password (required; database `Ecommerce`) |
| `DB_USERNAME` | MySQL user (optional, default `root`) |
| `ADMIN_REGISTRATION_CODE` | Admin registration code (optional, demo default above) |
| `MAIL_HOST` / `MAIL_PORT` | Real Email OTP — `smtp.gmail.com` / `587` |
| `MAIL_USERNAME` / `MAIL_PASSWORD` | Real Email OTP — Gmail + App Password |
| `MSG91_AUTH_KEY` / `MSG91_TEMPLATE_ID` / `MSG91_SENDER_ID` | Real Phone OTP (MSG91) |
| `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_FROM_NUMBER` | Real Phone OTP (Twilio alternative) |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Razorpay test-mode gateway (see below) |

## Verify the MySQL data

After the backend has started once, open **MySQL Workbench** (or the
`mysql` CLI) and run:

```sql
SHOW DATABASES;
USE Ecommerce;
SHOW TABLES;   -- expect the 13 service-prefixed tables listed above

SELECT id, name, email, role, email_verified, phone_verified FROM auth_users;
SELECT id, name, brand, category, price, stock FROM product_products;
SELECT id, name FROM product_categories;
SELECT * FROM cart_items;
SELECT * FROM cart_wishlist_items;
SELECT id, order_number, email, payment_method, total_amount, status FROM order_orders;
SELECT * FROM order_order_items;
SELECT id, order_id, method, amount, status, transaction_id FROM payment_payments;
SELECT * FROM inventory_items;
SELECT id, order_id, status, current_location, estimated_delivery FROM delivery_shipments;
SELECT * FROM delivery_events ORDER BY id DESC;
SELECT id, product_id, user_name, rating, comment FROM product_reviews;
```

## Case-study demo script (customer buys 3 products → pays → tracks delivery)

Do this with the backend running and the footer showing
**"Server connected"**, so every step is saved in MySQL.

1. Open http://localhost:5173 (press **Ctrl+F5** once if you just pulled
   new code) and click **Login**. Login as the customer:
   `customer@shopkart.in` / `customer123`.
2. Add **3 products** to the cart, one by one. Suggested trio: search
   **"boAt"** → open *boAt Airdopes 141* → **Add to Cart**; search
   **"yoga mat"** → *Boldfit Yoga Mat* → **Add to Cart**; search
   **"Atomic Habits"** → **Add to Cart**. (Any 3 products work.)
3. Open **Cart** (header icon, badge shows 3). Show the price details,
   apply coupon **`FIRST10`**, then click **Place Order**.
4. On **Checkout**, fill the delivery address (name, 10-digit phone,
   6-digit pincode, city, state, address line).
5. Choose **UPI**, enter a UPI id like `name@okbank`, and click
   **Place Order**. (Card and Cash on Delivery also work; a card number
   ending `0000` simulates a declined payment.)
6. On the **Order placed successfully** page, click **Track Order**. Show
   the timeline: **Order Placed** is current; Confirmed, Shipped, Out for
   Delivery and Delivered are pending. Note the order id and transaction
   id in the invoice panel.
7. Advance the delivery as the admin: **Logout**, login as
   `admin@shopkart.in` / `admin123`, open **Admin → Delivery** tab, find
   the order and click **Advance to Confirmed**. Click **Advance to
   Shipped** next, and so on through **Out for Delivery** and
   **Delivered**. (The Orders tab status dropdown does the
   same and keeps the shipment in sync.)
8. Logout, login again as the customer, open **My Orders → Track /
   Details** and show the updated timeline with timestamps.
9. Optional extras: open a product and drag the **360° view**; heart a
   product into the **Wishlist**; post a **review**; show the admin
   **Dashboard / Payments / Users** tabs; show Eureka
   (http://localhost:8761) and the MySQL `Ecommerce` tables with the
   queries above (`order_orders`, `payment_payments`,
   `delivery_shipments` now contain this order).

## Screenshots checklist (for submission)

Capture these yourself from your own run (backend connected):

- [ ] Home page — ShopKart logo/header, hero/offers, category tiles, brand strip
- [ ] Product listing with filters + sorting applied
- [ ] Product detail (e.g. Apple iPhone 15) with the **360° drag view**
- [ ] Cart with 3 products and coupon `FIRST10` applied
- [ ] Checkout with UPI selected
- [ ] Order success page
- [ ] Order tracking timeline (advance 2–3 stages first)
- [ ] Wishlist page
- [ ] Register page (Customer/Admin cards + Email/Phone OTP choice)
- [ ] OTP verification screen (and the real OTP email in your inbox, if Gmail SMTP is configured — never screenshot secret values)
- [ ] Login page showing Password | Email OTP | Phone OTP tabs
- [ ] Admin Dashboard, plus Orders, Delivery, Payments and Users tabs
- [ ] Eureka dashboard (http://localhost:8761) with all services UP
- [ ] MySQL Workbench: `Ecommerce` → `SHOW TABLES;` and rows in
      `product_products`, `auth_users`, `order_orders`, `payment_payments`,
      `delivery_shipments`
- [ ] Swagger UI of one service (e.g. http://localhost:8082/swagger-ui.html)
- [ ] Postman login + place-order responses (collection in `documentation/`)

## Troubleshooting

- **Build fails: jar locked / "being used by another process" / port in
  use:** old services are still running. Run
  `Stop-Process -Name java -Force`, then `.\build-all.ps1` /
  `.\run-all.ps1` again. (Or find one port: `netstat -ano | findstr :8080`,
  then `taskkill /PID <pid> /F`.)
- **Backend fails to start / "Access denied for user 'root'" /
  communications link failure:** MySQL is not running, or `DB_PASSWORD`
  is not set / wrong. Start MySQL (Services app → MySQL80 → Running),
  set `DB_PASSWORD`, **close and reopen PowerShell**, then run again.
  `run-all.ps1` warns when `DB_PASSWORD` is missing.
- **Footer shows "Server unreachable" (offline indicator):** the gateway
  or product service is not up yet. Wait ~1 minute after
  `.\run-all.ps1`, check http://localhost:8080/actuator/health and
  Eureka http://localhost:8761, then refresh (Ctrl+F5). The page
  re-checks automatically and flips to "Server connected" when the
  backend comes up.
- **Eureka shows fewer services:** registration takes ~30–60 seconds.
  Check each service window for `Started …Application`; a window with a
  stack trace usually means MySQL/`DB_PASSWORD` or a port clash (above).
- **Page looks old after `git pull`:** press **Ctrl+F5**; if the frontend
  was already running, stop it (Ctrl+C) and run `npm run dev` again.
- **Login fails:** use the demo accounts above. New accounts must verify
  the OTP first; deactivated accounts cannot login (an admin can
  reactivate them in Admin → Users).
- **OTP not received by email/SMS:** if the demo banner is showing, real
  OTP is not configured or the backend was started from an old PowerShell
  window — see the troubleshooting table in
  [`documentation/otp-setup.md`](documentation/otp-setup.md) (App Password
  vs account password, Spam folder, MSG91 DLT, Twilio trial numbers).
- **No MySQL available:** start each jar with
  `--spring.profiles.active=demo` for in-memory H2 demo mode (seeded
  data, resets on restart). MySQL is the default and the mode to use for
  submission screenshots.
- **Maven build fails the first time:** check your internet connection
  (dependencies download from Maven Central) and run `.\build-all.ps1`
  again.

## Honest limitations

- **360° view is simulated** from 1–3 real product photos (crossfade +
  CSS 3D transforms), labelled as such in the UI — it is not a true
  360° photoshoot of each product.
- **Payments:** with Razorpay test keys configured, checkout runs the
  real Razorpay gateway in **test mode** (signature verified server-side;
  no real money — live mode needs merchant KYC). Without keys, UPI/Card
  uses the built-in flow with bank-style payment OTP and database
  transaction records; a card ending `0000` simulates a decline. Card
  numbers are masked before storage and never persisted in the browser.
- **OTP is demo mode until a provider is configured:** without Gmail
  SMTP / MSG91 / Twilio env vars the OTP is shown on screen instead of
  being emailed/SMSed (see Real OTP setup). SMS sending is a paid
  provider service.
- **Brand names and photos** identify the demo catalog only; ShopKart is
  not affiliated with those brands or with any existing marketplace.
- Demo accounts, the demo admin code and the seeded sample order exist
  for the capstone demo. JWTs are issued at login, but for demo
  simplicity the services do not yet enforce per-endpoint authorization —
  do not deploy this as-is to production.
- If the backend is down, the frontend falls back to a local catalog and
  browser-stored cart/orders so the UI still demos; those local orders
  are not in MySQL until placed again with the backend connected.

## Optional: Docker

```bash
mvn -f backend/pom.xml clean package -DskipTests   # jars needed by Dockerfiles
docker compose up --build
```

Frontend on http://localhost:5173, gateway on 8080, Eureka on 8761.
The Windows PowerShell flow above is the primary, tested path.
