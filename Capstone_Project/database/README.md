# Database

Default demo mode needs **no database setup**: every service uses an in-memory
H2 database and seeds its own demo data on startup.

## MySQL mode (optional)
1. Install MySQL and create databases:
   `mysql -u root -p < database/mysql-init.sql`
2. Set environment variables (never commit real passwords):
   - `DB_USERNAME` and `DB_PASSWORD`
3. Start each service with the mysql profile:
   `java -jar target/<service>.jar --spring.profiles.active=mysql`

Each service reads `application-mysql.properties` in its own resources folder.
Schema is created by Hibernate (`ddl-auto=update`); `schema.sql` here documents
the main tables for the report/viva.
