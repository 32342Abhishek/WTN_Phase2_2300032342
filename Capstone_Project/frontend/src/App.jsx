import React, { useEffect, useLayoutEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext.jsx';
import { AuthHeader, BackToTop, BottomNav, Footer, Header, Toasts } from './components/ui.jsx';
import Home from './pages/Home.jsx';
import Play from './pages/Play.jsx';
import Categories from './pages/Categories.jsx';
import Services from './pages/Services.jsx';
import { Listing, ProductDetail } from './pages/Shop.jsx';
import { Cart, Checkout, Dashboard, ForgotPassword, Login, OrderDetail, OrderSuccess, Orders, Register, Wishlist } from './pages/Account.jsx';
import Admin from './pages/Admin.jsx';
import { About, Contact } from './pages/Info.jsx';
import { Brands, CategoryPage, ComparePage, Deals, Help, NotFound } from './pages/Discover.jsx';
import { ExpressCategory, ExpressHome } from './pages/Express.jsx';
import { CompareTray } from './components/Compare.jsx';

// Every navigation opens the new page at the top (product clicks open a
// separate page, they never just scroll the current one). In-page hash
// anchors (e.g. #specifications) keep their anchor behaviour.
function ScrollToTop() {
  const { pathname, search, hash } = useLocation();
  // Instant jump BEFORE paint: a product click must open the new page at the
  // top immediately, never visibly scroll there. (Root cause of the old
  // behaviour: global CSS scroll-behavior:smooth animated window.scrollTo.)
  useLayoutEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { el.scrollIntoView({ behavior: 'auto', block: 'start' }); return; }
    }
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    html.style.scrollBehavior = prev;
  }, [pathname, search, hash]);
  return null;
}

const PAGE_TITLES = [
  [/^\/$/, 'ShopKart — Online Shopping for Mobiles, Electronics, Fashion & More'],
  [/^\/express/, 'ShopKart Express — Grocery & Daily Essentials Delivered Fast'],
  [/^\/products/, 'Shop Products Online — ShopKart'],
  [/^\/product\//, 'Buy Online at Best Price — ShopKart'],
  [/^\/cart/, 'Your Cart — ShopKart'],
  [/^\/checkout/, 'Checkout — ShopKart'],
  [/^\/wishlist/, 'Your Wishlist — ShopKart'],
  [/^\/login/, 'Login — ShopKart'],
  [/^\/register/, 'Create Account — ShopKart'],
  [/^\/forgot-password/, 'Forgot Password — ShopKart'],
  [/^\/account/, 'My Account — ShopKart'],
  [/^\/orders/, 'My Orders — ShopKart'],
  [/^\/admin/, 'Admin Dashboard — ShopKart'],
  [/^\/deals/, 'Deals of the Day — ShopKart'],
  [/^\/brands/, 'Shop by Brand — ShopKart'],
  [/^\/categories/, 'All Categories — ShopKart'],
  [/^\/category\//, 'Shop by Category — ShopKart'],
  [/^\/help/, 'Help Centre — ShopKart'],
  [/^\/about/, 'About Us — ShopKart'],
  [/^\/contact/, 'Contact Us — ShopKart'],
  [/^\/compare/, 'Compare Products — ShopKart'],
  [/^\/play/, 'ShopKart Play — Live Deals'],
  [/^\/services/, 'ShopKart Services'],
];

// Admins manage the platform — customer shopping pages are not for them.
// Any customer-only route redirects to the matching admin section.
function adminRedirect(pathname) {
  if (pathname === '/') return '/admin';
  if (/^\/(cart|checkout|wishlist|compare|deals|offers|express|grocery|play)(\/|$)/.test(pathname)) return '/admin';
  if (/^\/services(\/|$)/.test(pathname)) return '/admin';
  if (/^\/orders(\/|$)/.test(pathname)) return '/admin?tab=Orders';
  if (/^\/order-success(\/|$)/.test(pathname)) return '/admin?tab=Orders';
  if (/^\/account(\/(orders|wishlist|cart|addresses|payments))?$/.test(pathname)) return '/admin';
  if (pathname === '/categories') return '/admin?tab=Categories';
  return null;
}

function Shell() {
  const location = useLocation();
  const { isAdmin } = useStore();
  const adminTarget = isAdmin ? adminRedirect(location.pathname) : null;
  useEffect(() => {
    const hit = PAGE_TITLES.find(([re]) => re.test(location.pathname));
    document.title = hit ? hit[1] : 'ShopKart — Shop smart, live better';
    // Remember the last non-auth page so login/register (full pages) can
    // return the customer exactly where they were, whichever entry point
    // they used (header, cart, wishlist, checkout, footer…).
    if (!/^\/(login|register|forgot-password)/.test(location.pathname)) {
      try { sessionStorage.setItem('sk_return_to', location.pathname + location.search); } catch { /* private mode */ }
    }
  }, [location.pathname, location.search]);
  // Scroll-reveal: sections fade/slide in once when they enter the viewport.
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const els = document.querySelectorAll(
      '.section, .promo-row, .offer-banner, .trust-strip, .panel, .summary, .order-card, .results, .detail, .auth-split, .empty, .dash-hero, .dash-stat, .dash-quick-card, .dash-panel, .dash-side, .admin-side, .admin-topbar, .admin-stat, .admin-bars-panel');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('revealed'); io.unobserve(e.target); }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });
    els.forEach((el) => { el.classList.add('reveal'); io.observe(el); });
    // Safety: never leave content hidden if observation misses an element.
    const t = setTimeout(() => els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('revealed');
    }), 1600);
    return () => { io.disconnect(); clearTimeout(t); };
  }, [location.pathname]);
  const isAuthPage = /^\/(login|register|forgot-password)/.test(location.pathname);
  return (
    <>
      <ScrollToTop />
      {adminTarget && <Navigate to={adminTarget} replace />}
      {isAuthPage ? <AuthHeader /> : <Header />}
      {/* key by path: each page fades/slides in on navigation */}
      <div key={location.pathname} className="page-transition">
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/play" element={<Play />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/services/:kind" element={<Services />} />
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
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/account" element={<Dashboard view="overview" />} />
          <Route path="/account/orders" element={<Dashboard view="orders" />} />
          <Route path="/account/wishlist" element={<Dashboard view="wishlist" />} />
          <Route path="/account/cart" element={<Dashboard view="cart" />} />
          <Route path="/account/addresses" element={<Dashboard view="addresses" />} />
          <Route path="/account/payments" element={<Dashboard view="payments" />} />
          <Route path="/account/settings" element={<Dashboard view="settings" />} />
          <Route path="/profile" element={<Navigate to="/account/settings" replace />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/deals" element={<Deals />} />
          <Route path="/offers" element={<Navigate to="/deals" replace />} />
          <Route path="/brands" element={<Brands />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/appliances" element={<Navigate to="/category/appliances" replace />} />
          <Route path="/help" element={<Help />} />
          <Route path="/faq" element={<Navigate to="/help" replace />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/express" element={<ExpressHome />} />
          <Route path="/express/:slug" element={<ExpressCategory />} />
          <Route path="/grocery" element={<Navigate to="/express" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      {!isAuthPage && <Footer />}
      {!isAuthPage && <BottomNav />}
      <Toasts />
      <BackToTop />
      <CompareTray />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || undefined}>
        <Shell />
      </BrowserRouter>
    </StoreProvider>
  );
}
