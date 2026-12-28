# ShopKart API List (via gateway http://localhost:8080)

| Module | Endpoint | Description |
|---|---|---|
| Auth | POST /api/auth/register | Register customer |
| Auth | POST /api/auth/login | Login, returns JWT |
| Auth | GET /api/auth/users | List users (admin) |
| Product | GET /api/products?search=&category=&minPrice=&maxPrice=&minRating=&sort= | Search/filter/sort |
| Product | GET /api/products/{id} | Product detail |
| Product | POST/PUT/DELETE /api/products[/{id}] | Admin product management |
| Product | GET/POST /api/categories | Categories |
| Reviews | GET/POST /api/products/{id}/reviews | Reviews |
| Cart | GET /api/cart/{userId} | View cart |
| Cart | POST /api/cart, PUT/DELETE /api/cart/{id} | Add/update/remove |
| Wishlist | GET /api/wishlist/{userId}, POST /api/wishlist, DELETE /api/wishlist/{id} | Wishlist |
| Order | POST /api/orders | Place order |
| Order | GET /api/orders/user/{userId}, GET /api/orders/{id}, GET /api/orders | Order history/detail/all |
| Order | PUT /api/orders/{id}/status, PUT /api/orders/{id}/cancel | Status/cancel |
| Payment | POST /api/payments | Pay (card ending 0000 fails - demo) |
| Payment | GET /api/payments/user/{userId}, GET /api/payments/order/{orderId} | History |
| Payment | POST /api/payments/{id}/refund | Refund |
| Inventory | GET /api/inventory, GET /api/inventory/low-stock | Stock list/low stock |
| Inventory | PUT /api/inventory/product/{id}, POST /api/inventory/reduce, /restore | Stock update |
| Delivery | GET /api/delivery/order/{orderId} | Tracking timeline |
| Delivery | PUT /api/delivery/order/{orderId}/advance | Simulate next delivery stage |
