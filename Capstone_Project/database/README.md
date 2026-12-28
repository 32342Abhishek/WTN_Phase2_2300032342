# Database

ShopKart uses **MySQL by default** — one database per microservice:

| Service | Database |
|---|---|
| auth-service | `shopkart_authdb` |
| product-service | `shopkart_productdb` |
| cart-service | `shopkart_cartdb` |
| order-service | `shopkart_orderdb` |
| payment-service | `shopkart_paymentdb` |
| inventory-service | `shopkart_inventorydb` |
| delivery-service | `shopkart_deliverydb` |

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
   `Capstone_Project` folder). Databases are auto-created
   (`createDatabaseIfNotExist=true`), tables are created by Hibernate
   (`ddl-auto=update`), and demo data (24 products, demo users, sample order)
   is seeded only when tables are empty — restarting does not duplicate data.

## Verify in MySQL Workbench
```sql
SHOW DATABASES;
USE shopkart_productdb;
SHOW TABLES;
SELECT id, name, price, stock FROM products;
USE shopkart_authdb;
SELECT id, name, email, role, email_verified FROM users;
```

## No-MySQL fallback (H2 demo profile)
If MySQL is not available, start each service with the `demo` profile:
```powershell
java -jar backend\auth-service\target\auth-service-1.0.0.jar --spring.profiles.active=demo
```
Data then lives in in-memory H2 and resets on restart. `mysql-init.sql` in
this folder is only for manually pre-creating databases; `schema.sql`
documents the main tables for the report/viva.
