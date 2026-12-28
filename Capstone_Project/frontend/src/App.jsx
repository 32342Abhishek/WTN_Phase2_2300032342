import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext.jsx';
import { BackToTop, BottomNav, Footer, Header, Toasts } from './components/ui.jsx';
import Home from './pages/Home.jsx';
import { Listing, ProductDetail } from './pages/Shop.jsx';
import { Cart, Checkout, Login, OrderDetail, OrderSuccess, Orders, Profile, Register, Wishlist } from './pages/Account.jsx';
import Admin from './pages/Admin.jsx';

function Shell() {
  const location = useLocation();
  return (
    <>
      <Header />
      {/* key by path: each page fades/slides in on navigation */}
      <div key={location.pathname} className="page-transition">
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Listing />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success/:id" element={<OrderSuccess />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <Footer />
      <BottomNav />
      <Toasts />
      <BackToTop />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </StoreProvider>
  );
}
