# ShopKart Frontend 🛍️

Online Shopping and E-Commerce Platform — React frontend (Wipro TalentNext Capstone).
Browse → Cart → Checkout/Pay → Track delivery, Flipkart/Amazon-style design with an original **ShopKart** brand.

## Run it

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

Production build check:

```bash
npm run build
```

## Backend connection (optional for demo)

The app calls the API gateway at `VITE_API_BASE_URL` (default `http://localhost:8080`, see `.env.example`):

- `GET /api/products`, `POST /api/auth/login`, `POST /api/auth/register`
- `POST /api/cart/items`, `POST /api/wishlist`, `POST /api/orders`
- `PUT /api/delivery/{id}/advance`, `PUT /api/orders/{id}/cancel`, product CRUD for admin

**Offline demo mode:** if the backend is unreachable, the header shows an amber
"Offline demo mode" dot and everything still works with the bundled 24-product
catalog + `localStorage` (cart, wishlist, orders, addresses, reviews). When the
backend responds, the dot turns green ("Online") and API data is used.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Customer | `customer@shopkart.in` | `customer123` |
| Admin | `admin@shopkart.in` | `admin123` |

The customer account has a seeded **SHIPPED** demo order to show tracking.

## Case-study demo (buy 3 products)

Click **"▶ Demo: Buy 3 products"** on the home page (or in the empty cart).
It adds boAt Airdopes 141 Earbuds, Boldfit Yoga Mat and Atomic Habits to the cart.
Then: Place Order → address → pay (UPI / Card / COD) → order success →
**Track Order** → use **"Simulate delivery update"** to advance
Placed → Confirmed → Shipped → Out for Delivery → Delivered.

## Coupons

- `FIRST10` — 10% off up to ₹500 (min ₹999)
- `FESTIVE20` — 20% off up to ₹2,000 (min ₹2,999)
- `FREESHIP` — free delivery (otherwise free above ₹499, else ₹49)

Demo payment note: a card ending in `0000` is declined (cart stays safe).

## Pages

Home (hero carousel, category tiles, Deals of the Day countdown, product rails) ·
Product listing (search, category/price/rating/brand/discount/stock filters, sorting) ·
Product detail (gallery, offers, pincode check, reviews, similar products) ·
Cart · Wishlist · Checkout · Order success · Orders · Order tracking timeline ·
Login · Register · Profile · Admin (stats, product CRUD, inventory, order status)

## Tech

React 18.3.1 · Vite 5.4.8 · react-router-dom 6.26.2 · axios 1.7.7 · hand-written CSS (no Tailwind) · INR (₹, en-IN) formatting · local SVG product images in `public/products/`.
