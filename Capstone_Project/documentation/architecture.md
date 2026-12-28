# ShopKart Architecture

```
React Frontend (5173)
        |
        v
API Gateway (8080) ---- Eureka Server (8761)  [service discovery]
        |
        +-- AuthService      (8081)  register/login, BCrypt, JWT, roles
        +-- ProductService   (8082)  products, categories, search/filter, reviews
        +-- CartService      (8083)  cart + wishlist
        +-- OrderService     (8084)  orders, status flow
        +-- PaymentService   (8085)  UPI/Card/COD mock gateway, refunds
        +-- InventoryService (8086)  stock check/reduce/restore, low stock
        +-- DeliveryService  (8087)  shipments, tracking timeline
```

- Each microservice is a separate Spring Boot Maven project with its own database
  (H2 in demo mode, MySQL with the `mysql` profile).
- Order placement calls InventoryService (reduce stock) and DeliveryService
  (create shipment) over REST with fallback, so one service being down does
  not break checkout.
- Delivery stage advance syncs the order status back to OrderService.
- Swagger UI per service: `http://localhost:<port>/swagger-ui.html`
