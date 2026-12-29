# ShopKart API List (via gateway http://localhost:8080)

| Module | Endpoint | Description |
|---|---|---|
| Auth | POST /api/auth/register | Register as CUSTOMER or ADMIN (admin needs adminCode); sends OTP, returns demoOtp in demo mode |
| Auth | POST /api/auth/request-otp | Request OTP {channel: EMAIL\|PHONE, identifier, purpose: REGISTER\|LOGIN} |
| Auth | POST /api/auth/verify-otp | Verify registration OTP -> JWT |
| Auth | POST /api/auth/resend-otp | Resend OTP |
| Auth | POST /api/auth/login-otp/request | Request login OTP |
| Auth | POST /api/auth/login-otp/verify | Verify login OTP -> JWT |
| Auth | POST /api/auth/login | Login, returns JWT |
| Auth | GET /api/auth/users | List users (admin) |
| Auth | PUT /api/auth/users/{id}/role | Change user role (admin) |
| Auth | PUT /api/auth/users/{id}/active | Activate/deactivate user (admin) |
| Auth | DELETE /api/auth/users/{id} | Delete user (admin) |
| Product | GET /api/products?search=&category=&minPrice=&maxPrice=&minRating=&sort= | Search/filter/sort |
| Product | GET /api/products/{id} | Product detail |
| Product | POST/PUT/DELETE /api/products[/{id}] | Admin product management |
| Product | GET/POST /api/categories | Categories |
| Product | PUT/DELETE /api/categories/{id} | Rename/delete category (admin; delete blocked if in use) |
| Reviews | GET/POST /api/products/{id}/reviews | Reviews |
| Reviews | GET /api/reviews, DELETE /api/reviews/{id} | All reviews / delete (admin) |
| Cart | GET /api/cart/{userId} | View cart |
| Cart | POST /api/cart, PUT/DELETE /api/cart/{id} | Add/update/remove |
| Wishlist | GET /api/wishlist/{userId}, POST /api/wishlist, DELETE /api/wishlist/{id} | Wishlist |
| Order | POST /api/orders | Place order |
| Order | GET /api/orders/user/{userId}, GET /api/orders/{id}, GET /api/orders | Order history/detail/all |
| Order | PUT /api/orders/{id}/status, PUT /api/orders/{id}/cancel | Status/cancel |
| Payment | POST /api/payments | Pay (card ending 0000 fails - demo) |
| Payment | GET /api/payments | All transactions (admin) |
| Payment | GET /api/payments/user/{userId}, GET /api/payments/order/{orderId} | History |
| Payment | POST /api/payments/{id}/refund | Refund |
| Inventory | GET /api/inventory, GET /api/inventory/low-stock | Stock list/low stock |
| Inventory | PUT /api/inventory/product/{id}, POST /api/inventory/reduce, /restore | Stock update |
| Delivery | GET /api/delivery | All shipments (admin) |
| Delivery | GET /api/delivery/order/{orderId} | Tracking timeline |
| Delivery | PUT /api/delivery/order/{orderId}/advance | Simulate next delivery stage |
| Delivery | PUT /api/delivery/order/{orderId}/status | Set shipment status (order-service sync on admin status change/cancel) |

> OTP delivery: real Email OTP (Gmail SMTP) and real Phone OTP (MSG91/Twilio) when env vars are set; otherwise demo mode returns/shows the OTP. Login UI tabs: Password | Email OTP | Phone OTP. Setup: `documentation/otp-setup.md`.
