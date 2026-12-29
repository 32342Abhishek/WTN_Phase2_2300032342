-- ShopKart database: ONE MySQL database named `Ecommerce` shared by all
-- 7 business microservices. The services stay separated inside it because
-- every table carries its owning service's prefix:
--
--   auth-service      : auth_users
--                       (OTP fields are columns in auth_users:
--                        otp_hash, otp_purpose, otp_expiry, otp_attempts)
--   product-service   : product_categories, product_products, product_reviews
--   cart-service      : cart_items, cart_wishlist_items
--   order-service     : order_orders, order_order_items
--   payment-service   : payment_payments, payment_otps
--   inventory-service : inventory_items
--   delivery-service  : delivery_shipments, delivery_events
--
-- NOTE: you normally do NOT need to run this manually: every service JDBC
-- URL contains createDatabaseIfNotExist=true, so `Ecommerce` is created on
-- first startup. Tables are created by Hibernate (ddl-auto=update) and demo
-- data is seeded automatically only when a service's own tables are empty.
CREATE DATABASE IF NOT EXISTS Ecommerce;
USE Ecommerce;

-- Verification queries (run these in MySQL Workbench after starting the
-- backend; each service creates its tables when it first starts):
-- SHOW TABLES;
-- SELECT id, name, email, role, email_verified FROM auth_users;
-- SELECT id, name, price, stock FROM product_products;
-- SELECT id, order_number, user_id, total_amount, status FROM order_orders;
-- SELECT id, order_id, amount, method, status FROM payment_payments;
-- SELECT id, order_id, status, current_location FROM delivery_shipments;
