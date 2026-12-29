# Database

ShopKart uses **MySQL by default** — **one single database named
`Ecommerce`** shared by all 7 business microservices. The services stay
separated/grouped inside it because every table carries its owning
service's prefix, and each service only reads/writes its own tables
(**13 tables** in total inside `Ecommerce`):

| Service | Tables in `Ecommerce` |
|---|---|
| auth-service | `auth_users` (OTP fields are columns: `otp_hash`, `otp_purpose`, `otp_expiry`, `otp_attempts`) |
| product-service | `product_categories`, `product_products`, `product_reviews` |
| cart-service | `cart_items`, `cart_wishlist_items` |
| order-service | `order_orders`, `order_order_items` |
| payment-service | `payment_payments`, `payment_otps` |
| inventory-service | `inventory_items` |
| delivery-service | `delivery_shipments`, `delivery_events` |

Every service connects with
`jdbc:mysql://localhost:3306/Ecommerce?createDatabaseIfNotExist=true&...`
(credentials from `DB_USERNAME` / `DB_PASSWORD` env vars).

## Setup (Windows)
1. Install **MySQL 8** (MySQL Installer / MySQL Workbench) and make sure the
   MySQL service is **Running** (Services app -> MySQL80).
2. Set your MySQL root password as an environment variable (never commit it):
   ```powershell
   [Environment]::SetEnvironmentVariable("DB_PASSWORD", "your-mysql-password", "User")
   ```
   Close and reopen PowerShell after setting it. Optionally set `DB_USERNAME`
   if you do not use `root`.
3. Build and run the backend (`build-all.ps1`, then `run-all.ps1` from the
   `Capstone_Project` folder). The `Ecommerce` database is auto-created
   (`createDatabaseIfNotExist=true`), tables are created by Hibernate
   (`ddl-auto=update`), and demo data (real-brand products e.g. Apple iPhone 15, HP Pavilion, boAt Airdopes, Sony BRAVIA; demo users, sample order)
   is seeded only when a service's own tables are empty — restarting does
   not duplicate data.

## Verify in MySQL Workbench
```sql
SHOW DATABASES;
USE Ecommerce;
SHOW TABLES;
SELECT id, name, price, stock FROM product_products;
SELECT id, name, email, role, email_verified FROM auth_users;
SELECT id, order_number, user_id, total_amount, status FROM order_orders;
SELECT id, order_id, amount, method, status FROM payment_payments;
SELECT id, order_id, status, current_location FROM delivery_shipments;
```

## Migrating from the old per-service databases
Earlier versions used one database per service (`shopkart_authdb`,
`shopkart_productdb`, ...). Those old databases are **no longer used** —
you can ignore them, or drop them in Workbench
(`DROP DATABASE shopkart_authdb;` etc.) to keep things clean.
Data does **not** carry over automatically: `Ecommerce` starts fresh, demo
data and the demo accounts (`admin@shopkart.in` / `admin123`,
`customer@shopkart.in` / `customer123`) are re-seeded on first startup, and
any users you registered earlier in the old databases will need to register
again.

## No-MySQL fallback (H2 demo profile)
If MySQL is not available, start each service with the `demo` profile:
```powershell
java -jar backend\auth-service\target\auth-service-1.0.0.jar --spring.profiles.active=demo
```
Data then lives in in-memory H2 and resets on restart. `mysql-init.sql` in
this folder is only for manually pre-creating the `Ecommerce` database;
`schema.sql` documents the main tables for the report/viva.
