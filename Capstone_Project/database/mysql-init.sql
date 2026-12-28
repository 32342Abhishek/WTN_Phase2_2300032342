-- ShopKart databases (one per microservice).
-- NOTE: you normally do NOT need to run this manually: each service JDBC URL
-- contains createDatabaseIfNotExist=true, so databases are created on first
-- startup. Tables are created by Hibernate (ddl-auto=update) and demo data
-- is seeded automatically only when tables are empty.
CREATE DATABASE IF NOT EXISTS shopkart_authdb;
CREATE DATABASE IF NOT EXISTS shopkart_productdb;
CREATE DATABASE IF NOT EXISTS shopkart_cartdb;
CREATE DATABASE IF NOT EXISTS shopkart_orderdb;
CREATE DATABASE IF NOT EXISTS shopkart_paymentdb;
CREATE DATABASE IF NOT EXISTS shopkart_inventorydb;
CREATE DATABASE IF NOT EXISTS shopkart_deliverydb;
