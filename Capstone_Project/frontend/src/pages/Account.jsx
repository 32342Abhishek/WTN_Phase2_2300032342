import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import { normalizePhone, STAGES, stageLabel, useStore } from '../context/StoreContext.jsx';
import { EmptyState, Icon, Logo, ProductCard, ProductImg, RatingPill } from '../components/ui.jsx';
import api from '../api.js';
import OtpScreen from '../components/Otp.jsx';
import PaymentOtp from '../components/PaymentOtp.jsx';
import { coupons, deliveryDate, emiPerMonth, formatINR, heroImages } from '../data/catalog.js';
import { expressSlots, FREE_EXPRESS_ABOVE } from '../data/express.js';
import { FreshnessMeter, SlotPicker } from './Express.jsx';

export const PROTECTION_PER_ITEM = 99;

export function priceSummary(cartDetailed, couponCode, protection = 0) {
  const mrpTotal = cartDetailed.reduce((sum, i) => sum + i.product.mrp * i.qty, 0);
  const subtotal = cartDetailed.reduce((sum, i) => sum + i.product.price * i.qty, 0);
  const coupon = couponCode ? coupons[couponCode] : null;
  const couponValid = coupon && subtotal >= coupon.min;
  const couponDiscount = couponValid ? coupon.apply(subtotal) : 0;
  let delivery = subtotal === 0 || subtotal >= 499 ? 0 : 49;
  if (couponValid && coupon.freeShip) delivery = 0;
  const total = subtotal - couponDiscount + delivery + protection;
  return { mrpTotal, subtotal, discount: mrpTotal - subtotal, delivery, couponDiscount, couponValid, protection, total, savings: mrpTotal - total };
}

function SummaryBox({ s, couponCode, bankOffer = false }) {
  return (
    <div className="summary vlb-summary">
      <h3>Price Details</h3>
      <div><span>Price (MRP total)</span><b>{formatINR(s.mrpTotal)}</b></div>
      <div><span>Discount</span><b className="green">− {formatINR(s.discount)}</b></div>
      {couponCode && <div><span>Coupon ({couponCode})</span><b className="green">{s.couponValid ? `− ${formatINR(s.couponDiscount)}` : 'not applied'}</b></div>}
      <div><span>Delivery charges</span><b className={s.delivery === 0 ? 'green' : ''}>{s.delivery === 0 ? 'FREE' : formatINR(s.delivery)}</b></div>
      {s.protection > 0 && <div><span>ShopKart Protection Plan</span><b>{formatINR(s.protection)}</b></div>}
      {bankOffer && (
        <div className="vlb-bank-offer"><span><Icon name="bank" size={15} /> Bank offer</span>
          <b className="green">Up to ₹750 off</b>
          <small>Instant discount on select partner bank cards, applied at payment. T&amp;C apply.</small></div>
      )}
      <div className="summary-total"><span>Total Amount</span><b>{formatINR(s.total)}</b></div>
      <p className="green vlb-you-save">You will save {formatINR(s.savings)} on this order</p>
      <div><span>Estimated delivery</span><b>{deliveryDate(3)}</b></div>
      {s.total >= 3000 && <div><span>No-Cost EMI</span><b>{formatINR(emiPerMonth(s.total))}/month × 12</b></div>}
      {s.subtotal > 0 && s.subtotal < 499 && <p className="muted">Add {formatINR(499 - s.subtotal)} more for FREE delivery</p>}
    </div>
  );
}

// Load Razorpay Checkout on demand (only when the gateway is enabled on
// the server). Resolves with window.Razorpay; rejects if the script cannot
// be loaded so checkout can show a clear error and keep the cart safe.
let razorpayScriptPromise = null;
function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => (window.Razorpay
        ? resolve(window.Razorpay)
        : reject(new Error('Razorpay Checkout did not initialise')));
      script.onerror = () => {
        razorpayScriptPromise = null;
        reject(new Error('Could not load Razorpay Checkout'));
      };
      document.body.appendChild(script);
    });
  }
  return razorpayScriptPromise;
}

// Poll the backend every 10 seconds for order/delivery updates while the
// tab is visible; refresh immediately when the tab becomes visible again.
// Returns the last successful update time for the "Live updates" indicator.
function useLiveOrders() {
  const { online, user, refreshOrders } = useStore();
  const [updatedAt, setUpdatedAt] = useState(null);
  const active = online === true && !!user && /^\d+$/.test(String(user.id ?? ''));
  useEffect(() => {
    if (!active) return undefined;
    let cancelled = false;
    const tick = async () => {
      if (document.visibilityState === 'hidden') return; // pause when hidden
      const r = await refreshOrders();
      if (!cancelled && r?.ok) setUpdatedAt(r.at || new Date());
    };
    tick();
    const timer = setInterval(tick, 10000);
    const onVisible = () => { if (document.visibilityState === 'visible') tick(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [active, refreshOrders]);
  return { active, updatedAt };
}

function LiveUpdates({ active, updatedAt }) {
  if (!active && !updatedAt) return null;
  const time = updatedAt
    ? updatedAt.toLocaleTimeString('en-IN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : null;
  return (
    <p className="live-updates" role="status">
      <i className={`live-dot ${active ? 'on' : ''}`} aria-hidden="true" />
      <span>{active ? 'Live updates' : 'Live updates paused'}</span>
      {time && <span className="muted">· Updated {time}</span>}
    </p>
  );
}

function CartContent({ embedded = false }) {
  const { cartDetailed, setQty, removeFromCart, toggleWishlist, inWishlist, toast, location, user } = useStore();
  const [couponInput, setCouponInput] = useState('');
  const [couponCode, setCouponCode] = useState(() => localStorage.getItem('sk_coupon') || '');
  const [tab, setTab] = useState('shopkart'); // shopkart | essentials | express
  const [protection, setProtection] = useState(() => localStorage.getItem('sk_protection') === '1');
  const navigate = useNavigate();
  const itemCount = cartDetailed.reduce((n, i) => n + i.qty, 0);
  const protectionAmt = protection ? PROTECTION_PER_ITEM * itemCount : 0;
  const s = priceSummary(cartDetailed, couponCode, protectionAmt);
  const savedAddress = readAddresses()[0];

  useEffect(() => { localStorage.setItem('sk_protection', protection ? '1' : '0'); }, [protection]);

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!coupons[code]) { toast('Invalid coupon code', 'error'); return; }
    if (s.subtotal < coupons[code].min) { toast(`${code} needs a minimum order of ${formatINR(coupons[code].min)}`, 'error'); return; }
    setCouponCode(code); localStorage.setItem('sk_coupon', code); toast(`Coupon ${code} applied`);
  };

  const moveToWishlist = (id) => {
    if (!inWishlist(id)) toggleWishlist(id);
    removeFromCart(id);
    toast('Moved to your wishlist', 'info');
  };

  const Heading = embedded ? 'h2' : 'h1';
  const expressItems = cartDetailed.filter((i) => i.product.express);
  const expressCount = expressItems.reduce((n, i) => n + i.qty, 0);
  const expressTotal = expressItems.reduce((sum, i) => sum + i.product.price * i.qty, 0);
  const tabs = [
    ['shopkart', `ShopKart (${itemCount})`],
    ['express', `Express Grocery (${expressCount})`],
  ];

  return (
    <div className="vlb-cart">
      <Heading>My Cart</Heading>
      <div className="vlb-cart-tabs" role="tablist" aria-label="Cart sections">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key}
            className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>

      {tab !== 'shopkart' ? (
        expressItems.length ? (
          <section className="panel express-cart-panel">
            <div className="express-freebar">
              <span><Icon name="truck" size={17} /> {expressTotal >= FREE_EXPRESS_ABOVE
                ? 'FREE Express delivery unlocked'
                : `Add ${formatINR(FREE_EXPRESS_ABOVE - expressTotal)} more for FREE Express delivery`}</span>
              <span className="express-freebar-track"><i style={{ width: `${Math.min(100, Math.round((expressTotal / FREE_EXPRESS_ABOVE) * 100))}%` }} /></span>
            </div>
            {expressItems.map(({ product: p, qty }) => (
              <article key={p.id} className="express-cart-row">
                <Link to={`/product/${p.id}`} className="express-cart-thumb"><ProductImg p={p} /></Link>
                <span className="express-cart-info">
                  <Link to={`/product/${p.id}`}><b>{p.name}</b></Link>
                  <small>{p.unit} · {p.category}</small>
                  <FreshnessMeter p={p} compact />
                </span>
                <span className="express-stepper">
                  <button type="button" aria-label="Decrease" onClick={() => setQty(p.id, qty - 1)}><Icon name="minus" size={14} /></button>
                  <b>{qty}</b>
                  <button type="button" aria-label="Increase" onClick={() => setQty(p.id, Math.min(10, qty + 1))}><Icon name="plus" size={14} /></button>
                </span>
                <b>{formatINR(p.price * qty)}</b>
              </article>
            ))}
            <div className="express-cart-foot">
              <span>Express total <b>{formatINR(expressTotal)}</b> · one checkout for everything</span>
              <span className="row-center">
                <Link className="btn" to="/express">Add more grocery</Link>
                <button type="button" className="btn btn-primary" onClick={() => navigate('/checkout')}>Proceed to checkout</button>
              </span>
            </div>
          </section>
        ) : (
          <EmptyState icon="bolt" title="Your Express cart is empty">
            <p>Add vegetables, fruits, dairy and daily essentials for delivery in minutes. Free Express delivery above {formatINR(FREE_EXPRESS_ABOVE)}.</p>
            <div className="row-center">
              <Link className="btn btn-primary" to="/express">Open ShopKart Express</Link>
              <button type="button" className="btn" onClick={() => setTab('shopkart')}>View ShopKart Cart ({itemCount})</button>
            </div>
          </EmptyState>
        )
      ) : !cartDetailed.length ? (
        <div className="empty missing-cart">
          <div className="missing-cart-art" aria-hidden="true"><Icon name="cart" size={64} strokeWidth={1.1} /><span className="missing-cart-dot" /></div>
          <h2>Missing Cart items?</h2>
          {user
            ? <><p>Add items to your cart and they will show up here.</p>
              <Link className="btn btn-primary missing-login" to="/products">Shop Now</Link></>
            : <><p>Login to see the items you added previously</p>
              <Link className="btn btn-primary missing-login" to="/login">Login</Link></>}
          <Link className="missing-continue" to="/products">Continue Shopping</Link>
        </div>
      ) : (
        <>
          <div className="vlb-deliver-bar">
            <span className="vlb-deliver-text">
              <Icon name="location" size={18} />
              <span>
                Deliver to: <b>{savedAddress
                  ? `${savedAddress.name}, ${savedAddress.city} — ${savedAddress.pincode}`
                  : location?.pincode
                    ? `${location.city || 'India'} — ${location.pincode}`
                    : user?.name || 'your address'}</b>
                <small>{savedAddress?.line || `Estimated delivery by ${deliveryDate(3)}`}</small>
              </span>
            </span>
            <Link className="btn btn-small" to="/account/addresses">Change</Link>
          </div>

          <div className="two-col vlb-cart-cols">
            <section className="vlb-cart-items">
              {cartDetailed.map(({ product: p, qty }) => (
                <article key={p.id} className="vlb-cart-card">
                  <div className="vlb-cart-main">
                    <Link to={`/product/${p.id}`} className="vlb-cart-thumb"><ProductImg p={p} /></Link>
                    <div className="vlb-cart-info">
                      <Link to={`/product/${p.id}`}><b>{p.name}</b></Link>
                      <span className="muted small">{p.brand} · {p.category} · Sold by {p.seller || 'ShopKart Retail'}</span>
                      <span className="vlb-cart-rating"><RatingPill rating={p.rating} />
                        <small className="muted">{Number(p.ratingCount || 0).toLocaleString('en-IN')} ratings</small></span>
                      <div className="vlb-cart-price">
                        <b>{formatINR(p.price * qty)}</b>
                        <s className="muted">{formatINR(p.mrp * qty)}</s>
                        <span className="green">{Math.round((1 - p.price / p.mrp) * 100)}% off</span>
                      </div>
                      <span className="small">Delivery by <b>{deliveryDate(3)}</b>
                        {p.price >= 499 ? <span className="green"> · FREE</span> : <span className="muted"> · ₹49 delivery</span>}</span>
                      <div className="stepper vlb-stepper">
                        <button type="button" aria-label="Decrease quantity" onClick={() => setQty(p.id, qty - 1)}><Icon name="minus" size={15} /></button>
                        <b>{qty}</b>
                        <button type="button" aria-label="Increase quantity" onClick={() => setQty(p.id, Math.min(10, qty + 1))}><Icon name="plus" size={15} /></button>
                      </div>
                    </div>
                  </div>
                  <div className="vlb-cart-actions">
                    <button type="button" onClick={() => removeFromCart(p.id)}><Icon name="trash" size={15} /> Remove</button>
                    <button type="button" onClick={() => moveToWishlist(p.id)}><Icon name="heart" size={15} /> Move to Wishlist</button>
                    <button type="button" className="vlb-buy-now" onClick={() => navigate('/checkout')}><Icon name="bolt" size={15} /> Buy Now</button>
                  </div>
                </article>
              ))}

              <label className={`vlb-protection${protection ? ' on' : ''}`}>
                <input type="checkbox" checked={protection} onChange={(e) => setProtection(e.target.checked)} />
                <span className="vlb-protection-icon"><Icon name="shield" size={22} /></span>
                <span className="vlb-protection-text">
                  <b>ShopKart Protection Plan</b>
                  <small>1-year accidental damage &amp; extended warranty cover for every item in this order.</small>
                </span>
                <b>{formatINR(PROTECTION_PER_ITEM)}/item</b>
              </label>

              <section className="panel vlb-coupon-panel">
                <div className="coupon-row">
                  <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Coupon code (try FIRST10)" />
                  <button type="button" className="btn btn-small" onClick={applyCoupon}>Apply</button>
                  {couponCode && <span className="chip"><Icon name="check" size={13} /> {couponCode} <button type="button" aria-label="Remove coupon" onClick={() => { setCouponCode(''); localStorage.removeItem('sk_coupon'); localStorage.removeItem('sk_protection'); }}><Icon name="x" size={13} /></button></span>}
                </div>
                <p className="muted small">Coupons: FIRST10 (10% up to ₹500, min ₹999) · FESTIVE20 (20% up to ₹2,000, min ₹2,999) · FREESHIP</p>
              </section>
            </section>

            <aside className="vlb-cart-aside">
              <SummaryBox s={s} couponCode={couponCode} bankOffer />
              <p className="muted small vlb-secure-note"><Icon name="shield" size={14} /> Safe and secure payments · Easy 7-day returns</p>
            </aside>
          </div>

          <div className="vlb-sticky-buy">
            <span className="vlb-sticky-total">
              <s className="muted">{formatINR(s.mrpTotal + protectionAmt)}</s>
              <b>{formatINR(s.total)}</b>
              <small className="green">You save {formatINR(s.savings)}</small>
            </span>
            <button type="button" className="vlb-proceed" onClick={() => navigate('/checkout')}>
              Proceed to buy <Icon name="chevronRight" size={17} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function Cart() {
  return <main className="page"><CartContent /></main>;
}

function WishlistContent({ embedded = false }) {
  const { wishlist, productById, addToCart, toggleWishlist } = useStore();
  const items = wishlist.map(productById).filter(Boolean);
  const Heading = embedded ? 'h2' : 'h1';
  return (
    <><Heading>My Wishlist ({items.length})</Heading>
      {!items.length ? <EmptyState icon="heart" title="Nothing saved yet"><p>Tap the heart on any product to save it here.</p><Link className="btn btn-primary" to="/products">Browse Products</Link></EmptyState>
      : <div className="grid">{items.map((p) => (
        <div key={p.id} className="wish-wrap"><ProductCard p={p} />
          <div className="row-center"><button className="btn btn-small" onClick={() => { addToCart(p.id); toggleWishlist(p.id); }}>Move to Cart</button></div>
        </div>))}</div>}
    </>
  );
}

export function Wishlist() {
  return <main className="page"><WishlistContent /></main>;
}

const emptyAddress = { name: '', phone: '', pincode: '', city: '', state: '', line: '' };

export function Checkout() {
  const {
    cartDetailed, user, placeOrder, toast, online, location,
    requestPaymentOtp, verifyPaymentOtp,
    getGatewayConfig, createRazorpayOrder, verifyRazorpayPayment, updateOrderPayment,
  } = useStore();
  const navigate = useNavigate();
  const saved = useMemo(() => { try { return JSON.parse(localStorage.getItem('sk_addresses') || '[]'); } catch { return []; } }, []);
  const [address, setAddress] = useState(saved[0] || { ...emptyAddress, name: user?.name || '', phone: user?.phone || '', pincode: location?.pincode || '', city: location?.city || '' });
  const [pay, setPay] = useState('UPI');
  const [slot, setSlot] = useState(() => { try { return JSON.parse(localStorage.getItem('sk_express_slot')) || 'slot-1h'; } catch { return 'slot-1h'; } });
  const hasExpress = cartDetailed.some((i) => i.product.express);
  const chooseSlot = (id) => { setSlot(id); localStorage.setItem('sk_express_slot', JSON.stringify(id)); };
  const [upi, setUpi] = useState('');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [placingLabel, setPlacingLabel] = useState('');
  const [gateway, setGateway] = useState({ razorpayEnabled: false, keyId: null, mode: null });
  // Payment OTP step: { destinations, channel, initialResult, draft, amount, methodLabel }
  const [otpStep, setOtpStep] = useState(null);
  const [otpFinalising, setOtpFinalising] = useState(false);
  // Razorpay payment captured but order/verify still to finish (retryable
  // without paying again): { draft, amount, response, orderId, message }
  const [pendingVerify, setPendingVerify] = useState(null);
  const couponCode = localStorage.getItem('sk_coupon') || '';
  const protection = localStorage.getItem('sk_protection') === '1'
    ? PROTECTION_PER_ITEM * cartDetailed.reduce((n, i) => n + i.qty, 0) : 0;
  const s = priceSummary(cartDetailed, couponCode, protection);

  // Razorpay is offered only when the server says it is configured.
  useEffect(() => {
    let cancelled = false;
    if (online === false) { setGateway({ razorpayEnabled: false, keyId: null, mode: null }); return undefined; }
    getGatewayConfig().then((cfg) => { if (!cancelled) setGateway(cfg); });
    return () => { cancelled = true; };
  }, [online, getGatewayConfig]);

  // If Razorpay disappears (server went offline) while selected, fall back.
  useEffect(() => {
    if (pay === 'RAZORPAY' && !gateway.razorpayEnabled) setPay('UPI');
  }, [pay, gateway.razorpayEnabled]);

  const validate = () => {
    if (!address.name.trim()) return 'Please enter your name';
    if (!/^\d{10}$/.test(address.phone)) return 'Phone must be 10 digits';
    if (!/^\d{6}$/.test(address.pincode)) return 'Pincode must be 6 digits';
    if (!address.line.trim() || !address.city.trim() || !address.state.trim()) return 'Please complete the address';
    if (pay === 'UPI' && !/^[\w.-]+@[\w.-]+$/.test(upi.trim())) return 'Enter a valid UPI id (e.g. name@okhdfc)';
    if (pay === 'CARD') {
      const num = card.number.replace(/\s/g, '');
      if (!/^\d{16}$/.test(num)) return 'Card number must be 16 digits';
      const m = card.expiry.match(/^(\d{2})\/(\d{2})$/);
      if (!m || +m[1] < 1 || +m[1] > 12) return 'Expiry must be MM/YY';
      const exp = new Date(2000 + +m[2], +m[1], 0);
      if (exp < new Date()) return 'Card expiry must be in the future';
      if (!/^\d{3}$/.test(card.cvv)) return 'CVV must be 3 digits';
      if (num.endsWith('0000')) return 'Payment failed: card declined by bank. Your cart is safe — try another card or UPI/COD.';
    }
    return '';
  };

  // Snapshot the order at Place Order time so later cart edits cannot
  // change the amount the OTP / Razorpay payment was authorised for.
  const buildDraft = (extra = {}) => ({
    items: cartDetailed.map(({ product: p, qty }) => ({ id: p.id, name: p.name, image: p.image, price: p.price, mrp: p.mrp, qty })),
    address,
    payment: pay === 'CARD' ? `Card •••• ${card.number.replace(/\s/g, '').slice(-4)}`
      : pay === 'UPI' ? `UPI (${upi.trim()})`
      : pay === 'RAZORPAY' ? 'Razorpay (UPI / Card / Netbanking / Wallets)'
      : 'Cash on Delivery',
    paymentMethod: pay,
    upiId: pay === 'UPI' ? upi.trim() : undefined,
    cardNumber: pay === 'CARD' ? card.number.replace(/\s/g, '') : undefined,
    customerEmail: user?.email || undefined,
    subtotal: s.subtotal, delivery: s.delivery, protection: s.protection,
    couponDiscount: s.couponDiscount, couponCode: s.couponValid ? couponCode : '',
    total: s.total,
    ...extra,
  });

  const saveAddress = () => {
    const all = [address, ...saved.filter((a) => JSON.stringify(a) !== JSON.stringify(address))].slice(0, 3);
    localStorage.setItem('sk_addresses', JSON.stringify(all));
  };

  const finishOrder = async (draft) => {
    const order = await placeOrder(draft);
    localStorage.removeItem('sk_coupon'); localStorage.removeItem('sk_protection');
    toast('Order placed successfully');
    navigate(`/order-success/${order.id}`);
    return order;
  };

  const orderError = (err) => err?.response?.data?.message
    || 'Order could not be placed on the server. Your cart is safe — please try again.';

  // UPI / Card: request the payment OTP first; the order and payment are
  // created only after the OTP is verified on the next step.
  const startPaymentOtp = async (draft) => {
    const email = (user?.email || '').trim().toLowerCase();
    const phone = normalizePhone(user?.phone || address.phone);
    const destinations = [
      ...(email ? [{ channel: 'EMAIL', destination: email }] : []),
      ...(/^\d{10}$/.test(phone) ? [{ channel: 'PHONE', destination: phone }] : []),
    ];
    if (!destinations.length) {
      setError('Please add an email or 10-digit phone number so we can send the payment OTP.');
      return;
    }
    const channel = destinations[0].channel;
    setPlacing(true); setPlacingLabel('Sending payment OTP…');
    const r = await requestPaymentOtp({
      channel, destination: destinations[0].destination,
      amount: draft.total, method: pay,
    });
    setPlacing(false); setPlacingLabel('');
    if (!r.ok) { setError(r.error || 'Could not send the payment OTP. Please try again.'); return; }
    setOtpStep({
      destinations, channel, initialResult: r, draft, amount: draft.total,
      methodLabel: pay === 'CARD' ? 'Credit / Debit Card' : 'UPI',
    });
    window.scrollTo(0, 0);
  };

  const onPaymentOtpVerified = async (verificationId) => {
    if (!otpStep) return;
    setOtpFinalising(true);
    try {
      await finishOrder({ ...otpStep.draft, otpVerificationId: verificationId });
    } catch (err) {
      setOtpFinalising(false);
      setOtpStep(null);
      setError(`OTP verified, but the order could not be placed. ${orderError(err)}`);
    }
  };

  // Razorpay: create the gateway order, open Razorpay Checkout, and only
  // after a successful payment place the ShopKart order and verify the
  // signature on the server. Dismiss/failure leaves no paid order behind.
  const startRazorpay = async (draft) => {
    setPlacing(true); setPlacingLabel('Opening secure Razorpay payment…');
    let Razorpay;
    try {
      Razorpay = await loadRazorpayCheckout();
    } catch {
      setPlacing(false); setPlacingLabel('');
      setError('Could not load Razorpay Checkout. Please check your connection and try again — your cart is safe and you have not been charged.');
      return;
    }
    const receipt = `SK${Date.now().toString().slice(-10)}`;
    const created = await createRazorpayOrder({ amount: draft.total, receipt });
    if (!created.ok) {
      setPlacing(false); setPlacingLabel('');
      setError(created.error || 'Could not start the Razorpay payment. Please try again.');
      return;
    }
    const keyId = created.keyId || gateway.keyId;
    if (!keyId) {
      setPlacing(false); setPlacingLabel('');
      setError('Razorpay is not configured on the server. Please choose UPI, Card or Cash on Delivery.');
      return;
    }
    let handlerCalled = false;
    const rzp = new Razorpay({
      key: keyId,
      amount: created.amountPaise ?? Math.round(draft.total * 100),
      currency: created.currency || 'INR',
      name: 'ShopKart',
      description: 'Payment for your ShopKart order',
      order_id: created.razorpayOrderId,
      prefill: {
        name: address.name || user?.name || '',
        email: user?.email || '',
        contact: normalizePhone(address.phone || user?.phone || ''),
      },
      theme: { color: '#0a5c4b' },
      modal: {
        ondismiss: () => {
          if (handlerCalled) return;
          setPlacing(false); setPlacingLabel('');
          setError('Razorpay payment was cancelled. Your order has not been placed and you have not been charged — tap Place Order to try again.');
        },
      },
      handler: async (response) => {
        handlerCalled = true;
        setPlacingLabel('Verifying your payment…');
        await completeRazorpay(draft, response, null);
      },
    });
    rzp.on('payment.failed', (resp) => {
      const reason = resp?.error?.description || resp?.error?.reason || '';
      setPlacing(false); setPlacingLabel('');
      setError(`Razorpay payment failed${reason ? `: ${reason}` : ''}. Your order has not been marked as paid — please try again.`);
    });
    rzp.open();
  };

  // Place the ShopKart order (once) and verify the Razorpay signature.
  // If either step fails after the customer has paid, keep everything
  // needed to retry finishing the order without paying again.
  const completeRazorpay = async (draft, response, existingOrderId) => {
    setPlacing(true); setPlacingLabel('Verifying your payment…');
    let orderId = existingOrderId;
    try {
      if (!orderId) {
        const order = await placeOrder({
          ...draft, skipPaymentRecord: true, paymentStatus: 'PENDING',
          transactionId: response.razorpay_payment_id,
        });
        orderId = order.id;
      }
      const verified = await verifyRazorpayPayment({
        orderId, amount: draft.total,
        razorpayOrderId: response.razorpay_order_id,
        razorpayPaymentId: response.razorpay_payment_id,
        razorpaySignature: response.razorpay_signature,
      });
      if (!verified.ok) throw new Error(verified.error || 'Payment verification failed.');
      updateOrderPayment(orderId, verified.payment);
      localStorage.removeItem('sk_coupon'); localStorage.removeItem('sk_protection');
      setPendingVerify(null);
      setPlacing(false); setPlacingLabel('');
      toast('Payment successful. Order placed successfully');
      navigate(`/order-success/${orderId}`);
    } catch (err) {
      setPlacing(false); setPlacingLabel('');
      setPendingVerify({
        draft, amount: draft.total, response, orderId,
        message: err?.message || orderError(err),
      });
      window.scrollTo(0, 0);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError('');
    saveAddress();
    const draft = buildDraft();
    if (pay === 'COD') {
      // Cash on Delivery needs no OTP and no gateway: place directly.
      setPlacing(true); setPlacingLabel('Placing order…');
      try { await finishOrder(draft); } catch (err2) { setError(orderError(err2)); }
      setPlacing(false); setPlacingLabel('');
      return;
    }
    if (pay === 'RAZORPAY') { await startRazorpay(draft); return; }
    await startPaymentOtp(draft);
  };

  const field = (label, key, props = {}) => (
    <label className="field">{label}<input value={address[key]} onChange={(e) => setAddress({ ...address, [key]: e.target.value })} {...props} /></label>
  );

  const steps = (active) => (
    <ol className="checkout-steps">
      <li className="done"><span className="step-num"><Icon name="check" size={13} /></span> Cart</li>
      <li className={active > 2 ? 'done' : 'on'}>
        <span className="step-num">{active > 2 ? <Icon name="check" size={13} /> : '2'}</span> Delivery Address
      </li>
      <li className={active >= 3 ? 'on' : ''}><span className="step-num">3</span> {active === 3 ? 'Payment Verification' : 'Payment'}</li>
      <li><span className="step-num">4</span> Order Complete</li>
    </ol>
  );

  // Razorpay paid but finishing the order needs a retry.
  if (pendingVerify) return (
    <main className="page"><h1>Checkout</h1>{steps(3)}
      <div className="two-col">
        <section className="panel">
          <div className="otp-screen payment-otp">
            <div className="empty-icon otp-icon"><Icon name="alert" size={32} strokeWidth={1.5} /></div>
            <h1>Payment received — finishing your order</h1>
            <p className="muted">
              Your Razorpay payment of <b>{formatINR(pendingVerify.amount)}</b> was received,
              but we could not finish placing your order yet. Please retry — you will not be charged again.
            </p>
            <p className="error-box" role="alert"><Icon name="alert" size={17} /><span>{pendingVerify.message}</span></p>
            <button
              type="button" className="btn btn-buy big full" disabled={placing}
              onClick={() => completeRazorpay(pendingVerify.draft, pendingVerify.response, pendingVerify.orderId)}
            >
              {placing ? 'Verifying your payment…' : 'Retry verification'}
            </button>
            <p className="muted small">Payment reference: {pendingVerify.response.razorpay_payment_id}</p>
          </div>
        </section>
        <aside>
          <div className="summary"><h3>Payment Summary</h3>
            <div><span>Amount paid via Razorpay</span><b>{formatINR(pendingVerify.amount)}</b></div>
            <div><span>Payment reference</span><b>{pendingVerify.response.razorpay_payment_id}</b></div>
            <p className="muted small">Retrying verification will not charge you again.</p>
          </div>
        </aside>
      </div>
    </main>
  );

  // Bank-style payment OTP step (UPI / Card).
  if (otpStep) return (
    <main className="page"><h1>Checkout</h1>{steps(3)}
      <div className="two-col">
        <section className="panel">
          <PaymentOtp
            amount={otpStep.amount}
            methodLabel={otpStep.methodLabel}
            destinations={otpStep.destinations}
            initialChannel={otpStep.channel}
            initialResult={otpStep.initialResult}
            finalising={otpFinalising}
            onRequest={(channel, destination) => requestPaymentOtp({
              channel, destination, amount: otpStep.amount, method: otpStep.draft.paymentMethod,
            })}
            onVerify={(verificationId, otp) => verifyPaymentOtp({ verificationId, otp })}
            onVerified={onPaymentOtpVerified}
            onBack={() => { setOtpStep(null); setError(''); }}
          />
        </section>
        <aside>
          <div className="summary"><h3>Order Summary</h3>
            {otpStep.draft.items.map((i) => <div key={i.id}><span>{i.name} × {i.qty}</span><b>{formatINR(i.price * i.qty)}</b></div>)}
          </div>
          <SummaryBox s={s} couponCode={couponCode} />
          <p className="muted small"><Icon name="shield" size={14} /> Safe and secure payments · Your order is placed only after OTP verification</p>
        </aside>
      </div>
    </main>
  );

  if (!cartDetailed.length) return <main className="page"><EmptyState icon="cart" title="Your cart is empty"><Link className="btn btn-primary" to="/products">Shop Now</Link></EmptyState></main>;

  const payOptions = [
    ['UPI', 'UPI', 'phone', 'Payment OTP verification on the next step'],
    ['CARD', 'Credit / Debit Card', 'card', 'Payment OTP verification on the next step'],
    ...(gateway.razorpayEnabled
      ? [['RAZORPAY', 'Pay securely with Razorpay (UPI, Cards, Netbanking, Wallets)', 'shield', 'You will be redirected to Razorpay’s secure checkout']]
      : []),
    ['COD', 'Cash on Delivery', 'cash', 'Pay when your order arrives'],
  ];

  return (
    <main className="page"><h1>Checkout</h1>
      {steps(2)}
      {!user && online && <p className="notice"><Icon name="lock" size={17} /><span>Please <Link to="/login">login</Link> to place this order — orders, payments and delivery tracking are saved against your account.</span></p>}
      {!user && !online && <p className="notice"><Icon name="info" size={17} /><span>You are checking out as a guest. <Link to="/login">Login</Link> to see this order under My Orders.</span></p>}
      <p className="muted">Estimated delivery by <b>{deliveryDate(3)}</b> · You save <b className="green">{formatINR(s.savings)}</b> on this order</p>
      <form className="two-col" onSubmit={submit}>
        <section className="panel">
          <h2>1. Delivery Address</h2>
          {saved.length > 0 && <div className="saved-row">{saved.map((a, i) => (
            <button type="button" key={i} className="chip" onClick={() => setAddress(a)}><Icon name="home" size={14} /> {a.name}, {a.city} {a.pincode}</button>))}</div>}
          <div className="form-grid">
            {field('Full name', 'name', { placeholder: 'Abhishek Kumar' })}
            {field('Phone (10 digits)', 'phone', { maxLength: 10, inputMode: 'numeric', placeholder: '9876543210' })}
            {field('Pincode (6 digits)', 'pincode', { maxLength: 6, inputMode: 'numeric', placeholder: '560001' })}
            {field('City', 'city', { placeholder: 'Bengaluru' })}
            {field('State', 'state', { placeholder: 'Karnataka' })}
            {field('Address (house, street, area)', 'line', { placeholder: '12, MG Road' })}
          </div>
{hasExpress && (<>
            <h2>2. Express Delivery Slot</h2>
            <p className="muted small">Your cart has ShopKart Express items. Pick when they should arrive — the Green Slot batches nearby orders into one trip.</p>
            <SlotPicker value={slot} onChange={chooseSlot} />
            <p className="muted small">Selected: <b>{expressSlots.find((x) => x.id === slot)?.label}</b></p>
          </>)}
          <h2>{hasExpress ? '3' : '2'}. Payment Method</h2>
          <div className="pay-options">
            {payOptions.map(([v, label, icon, sub]) => (
              <label key={v} className={pay === v ? 'pay on' : 'pay'}>
                <input type="radio" name="pay" checked={pay === v} onChange={() => setPay(v)} />
                <Icon name={icon} size={20} />
                <span className="pay-label">{label}<small>{sub}</small></span>
              </label>
            ))}
          </div>
          {pay === 'UPI' && <label className="field">UPI ID<input value={upi} onChange={(e) => setUpi(e.target.value)} placeholder="yourname@okhdfc" /></label>}
          {pay === 'CARD' && (
            <div className="form-grid">
              <label className="field">Card number (16 digits)<input value={card.number} maxLength={19} placeholder="4111 1111 1111 1111"
                onChange={(e) => setCard({ ...card, number: e.target.value.replace(/[^\d]/g, '').replace(/(\d{4})(?=\d)/g, '$1 ') })} /></label>
              <label className="field">Name on card<input value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} /></label>
              <label className="field">Expiry MM/YY<input value={card.expiry} maxLength={5} placeholder="12/28"
                onChange={(e) => { let v = e.target.value.replace(/[^\d]/g, ''); if (v.length > 2) v = `${v.slice(0, 2)}/${v.slice(2, 4)}`; setCard({ ...card, expiry: v }); }} /></label>
              <label className="field">CVV<input value={card.cvv} maxLength={3} inputMode="numeric" placeholder="123" onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '') })} /></label>
              <p className="muted small">Your card details are encrypted and never stored.</p>
            </div>
          )}
          {pay === 'RAZORPAY' && (
            <p className="notice"><Icon name="shield" size={17} /><span>You will pay {formatINR(s.total)} on Razorpay’s secure checkout using UPI, cards, netbanking or wallets. Your order is placed after the payment is verified.</span></p>
          )}
          {pay === 'COD' && <p className="muted">Pay {formatINR(s.total)} in cash/UPI when your order arrives. No OTP needed.</p>}
          {(pay === 'UPI' || pay === 'CARD') && (
            <p className="muted small"><Icon name="lock" size={14} /> For your security, a payment OTP will be sent to your {user?.email ? 'email' : 'phone'} for verification before your order is placed.</p>
          )}
          {error && <p className="error-box" role="alert"><Icon name="alert" size={17} /><span>{error}</span></p>}
        </section>
        <aside>
          <div className="summary"><h3>Order Summary</h3>
            {cartDetailed.map(({ product: p, qty }) => <div key={p.id}><span>{p.name} × {qty}</span><b>{formatINR(p.price * qty)}</b></div>)}
          </div>
          <SummaryBox s={s} couponCode={couponCode} />
          <button className="btn btn-buy big full" disabled={placing || (!user && online)} type="submit">
            {placing ? (placingLabel || 'Placing order…')
              : !user && online ? 'Login to Place Order'
              : pay === 'RAZORPAY' ? `Pay with Razorpay · ${formatINR(s.total)}`
              : `Place Order · ${formatINR(s.total)}`}</button>
          <p className="muted small"><Icon name="shield" size={14} /> Safe and secure payments · UPI / Card{gateway.razorpayEnabled ? ' / Razorpay' : ''} / COD · Easy 7-day returns</p>
        </aside>
      </form>
    </main>
  );
}

export function OrderSuccess() {
  const { id } = useParams();
  return (
    <main className="page">
      <div className="empty success">
        <div className="empty-icon"><Icon name="checkCircle" size={36} strokeWidth={1.5} /></div>
        <h1>Order placed successfully</h1>
        <p>Order ID: <b>{id}</b></p>
        <p className="muted">Confirmation has been sent to you. Track each delivery stage — Order Placed, Confirmed, Shipped, Out for Delivery and Delivered.</p>
        <div className="row-center">
          <Link className="btn btn-primary" to={`/orders/${id}`}><Icon name="location" size={16} /> Track Order</Link>
          <Link className="btn btn-yellow" to="/products">Continue Shopping</Link>
        </div>
      </div>
    </main>
  );
}

const statusClass = (s) => `status-badge st-${s.toLowerCase()}`;

function OrdersContent({ embedded = false }) {
  const { user, myOrders, addToCart } = useStore();
  const live = useLiveOrders();
  const Heading = embedded ? 'h2' : 'h1';
  if (!user) return <EmptyState icon="box" title="Login to see your orders"><p>Your orders and delivery tracking will appear here.</p><Link className="btn btn-primary" to="/login">Login</Link></EmptyState>;
  return (
    <>
      <div className="page-head"><Heading>My Orders ({myOrders.length})</Heading><LiveUpdates {...live} /></div>
      {!myOrders.length ? <EmptyState icon="box" title="No orders yet"><p>When you place an order, it will show up here.</p><Link className="btn btn-primary" to="/products">Start Shopping</Link></EmptyState>
      : myOrders.map((o) => (
        <article key={o.id} className="order-card">
          <div className="order-head"><span>Order <b>{o.id}</b> · {new Date(o.placedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            <span className={statusClass(o.status)}>{stageLabel(o.status)}</span></div>
          <div className="order-items">{o.items.map((i) => <span key={i.id}><ProductImg src={i.image} id={i.id} />{i.name} × {i.qty}</span>)}</div>
          <div className="order-foot"><b>{formatINR(o.total)}</b><span className="muted">{o.payment}</span>
            {o.paymentStatus && <span className={`pay-status ${String(o.paymentStatus).toUpperCase() === 'PAID' || String(o.paymentStatus).toUpperCase() === 'SUCCESS' ? 'paid' : 'pending'}`}>{String(o.paymentStatus).toUpperCase() === 'PAID' || String(o.paymentStatus).toUpperCase() === 'SUCCESS' ? 'Paid' : 'Payment pending'}</span>}
            {!['DELIVERED', 'CANCELLED'].includes(o.status) && <span className="green">Expected by {deliveryDate(3)}</span>}
            <button type="button" className="btn btn-small" onClick={() => o.items.forEach((i) => addToCart(i.id, i.qty, true))}><Icon name="refresh" size={14} /> Buy Again</button>
            <Link className="btn btn-small" to={`/orders/${o.id}`}>Track / Details</Link></div>
        </article>
      ))}
    </>
  );
}

export function Orders() {
  return <main className="page"><OrdersContent /></main>;
}

export function OrderDetail() {
  const { id } = useParams();
  const { orders, advanceOrder, cancelOrder } = useStore();
  const live = useLiveOrders();
  const o = orders.find((x) => String(x.id) === String(id));
  if (!o) return <main className="page"><div className="empty"><h2>Order not found</h2><Link className="btn btn-primary" to="/orders">My Orders</Link></div></main>;
  const idx = STAGES.indexOf(o.status);
  const histAt = (stage) => o.history?.find((h) => h.stage === stage)?.at;
  const canCancel = ['PLACED', 'CONFIRMED'].includes(o.status);
  return (
    <main className="page">
      <p className="breadcrumb"><Link to="/orders">My Orders</Link> › {o.id}</p>
      <div className="page-head">
        <h1>Order {o.id} <span className={statusClass(o.status)}>{stageLabel(o.status)}</span></h1>
        <LiveUpdates {...live} />
      </div>
      {o.note && <p className="notice">{o.note}</p>}
      <div className="two-col">
        <section className="panel">
          <h2>Delivery Tracking</h2>
          {o.status === 'CANCELLED' ? <p className="error-box" role="alert">This order was cancelled.</p> : (
            <ol className="timeline">{STAGES.map((stage, i) => (
              <li key={stage} className={i < idx ? 'done' : i === idx ? 'current' : ''}>
                <span className="tl-dot">{i < idx || o.status === 'DELIVERED' ? <Icon name="check" size={15} strokeWidth={2.6} /> : i + 1}</span>
                <div><b>{stageLabel(stage)}</b>
                  <small>{histAt(stage) ? new Date(histAt(stage)).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : i === idx + 1 ? 'Expected next' : 'Pending'}</small></div>
              </li>))}</ol>
          )}
          <div className="row">
            {o.status !== 'DELIVERED' && o.status !== 'CANCELLED' && <button type="button" className="btn btn-primary" onClick={() => advanceOrder(o.id)}><Icon name="truck" size={17} /> Simulate delivery update</button>}
            {canCancel && <button className="btn btn-danger" onClick={() => cancelOrder(o.id)}>Cancel Order</button>}
          </div>
          <h2>Items</h2>
          {o.items.map((i) => (
            <div key={i.id} className="cart-item"><ProductImg src={i.image} id={i.id} />
              <div className="cart-item-info"><Link to={`/product/${i.id}`}><b>{i.name}</b></Link>
              <span className="muted">Qty {i.qty} · {formatINR(i.price)} each</span></div><b>{formatINR(i.price * i.qty)}</b></div>
          ))}
        </section>
        <aside>
          <div className="summary"><h3>Invoice / Price Summary</h3>
            <div><span>Subtotal</span><b>{formatINR(o.subtotal)}</b></div>
            {o.couponDiscount > 0 && <div><span>Coupon {o.couponCode}</span><b className="green">− {formatINR(o.couponDiscount)}</b></div>}
            <div><span>Delivery</span><b className={o.delivery === 0 ? 'green' : ''}>{o.delivery === 0 ? 'FREE' : formatINR(o.delivery)}</b></div>
            {o.protection > 0 && <div><span>ShopKart Protection Plan</span><b>{formatINR(o.protection)}</b></div>}
            <div className="summary-total"><span>Total {o.payment?.includes('Cash') ? 'to pay' : 'paid'}</span><b>{formatINR(o.total)}</b></div>
            <p className="muted small">Payment: {o.payment}{o.transactionId ? ` · Txn ${o.transactionId}` : ''}</p>
            {o.paymentStatus && <p className="muted small">Payment status: <b>{String(o.paymentStatus).toUpperCase() === 'PAID' || String(o.paymentStatus).toUpperCase() === 'SUCCESS' ? 'Paid' : 'Pending'}</b></p>}
            {o.items?.some((i) => i.mrp > i.price) && <p className="green">You saved {formatINR(o.items.reduce((sum, i) => sum + (i.mrp - i.price) * i.qty, 0) + (o.couponDiscount || 0))} on this order</p>}
            {!['DELIVERED', 'CANCELLED'].includes(o.status) && <p><Icon name="truck" size={16} /> Expected delivery by <b>{deliveryDate(3)}</b></p>}
          </div>
          <div className="summary"><h3>Delivery Address</h3>
            <p><b>{o.address?.name}</b><br />{o.address?.line}<br />{o.address?.city}, {o.address?.state} — {o.address?.pincode}<br /><Icon name="phone" size={14} /> {o.address?.phone}</p>
          </div>
        </aside>
      </div>
    </main>
  );
}


// ShopKart split auth layout: deep-pine brand panel + white form card.
// Where to go after login/register: explicit state first, then the last
// non-auth page the customer was on, then role home.
export function returnTo(location, user) {
  const from = location?.state?.from;
  let stored = '';
  try { stored = sessionStorage.getItem('sk_return_to') || ''; } catch { /* ignore */ }
  if (user?.role === 'ADMIN') return '/admin';
  const target = [from, stored].find((t) => t && !/^\/(login|register|forgot-password)/.test(t));
  return target || '/';
}

function AuthShell({ title, sub, wide, children }) {
  return (
    <main className="page auth-page">
      <div className={wide ? 'auth-split auth-split-wide' : 'auth-split'}>
        <aside className="auth-brand">
          <div>
            <Logo light />
            <h2>{title}</h2>
            <p>{sub}</p>
            <ul className="auth-benefits">
              <li><Icon name="truck" size={18} /> Fast, free delivery on orders above ₹499</li>
              <li><Icon name="shield" size={18} /> Secure payments &amp; easy returns</li>
              <li><Icon name="tag" size={18} /> Exclusive offers, coupons &amp; No-Cost EMI</li>
              <li><Icon name="box" size={18} /> Live order &amp; delivery tracking</li>
            </ul>
          </div>
          <img className="auth-brand-img" src={heroImages[0]} alt="" loading="lazy"
            onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        </aside>
        <div className="auth-form">{children}</div>
      </div>
    </main>
  );
}

function TrustRow() {
  return (
    <div className="trust-row">
      <span><Icon name="lock" size={15} /> Secure login</span>
      <span><Icon name="shield" size={15} /> 100% Safe payments</span>
      <span><Icon name="check" size={15} /> Easy returns</span>
    </div>
  );
}

export function Login() {
  const { login, requestLoginOtp, resendOtp } = useStore();
  const navigate = useNavigate(); const location = useLocation();
  const [tab, setTab] = useState('password'); // 'password' | 'email-otp' | 'phone-otp'
  const [form, setForm] = useState(() => {
    let remembered = '';
    try { remembered = localStorage.getItem('sk_remember_email') || ''; } catch { /* ignore */ }
    return { email: remembered, password: '', phone: '' };
  });
  const [remember, setRemember] = useState(() => {
    try { return Boolean(localStorage.getItem('sk_remember_email')); } catch { return false; }
  });
  const [capsLock, setCapsLock] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [needsVerify, setNeedsVerify] = useState(false);
  const [otpStep, setOtpStep] = useState(null); // OTP screen props from StoreContext

  const goAfterLogin = (u) => navigate(returnTo(location, u), { replace: true });
  const switchTab = (t) => { setTab(t); setError(''); setNeedsVerify(false); };

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError(''); setNeedsVerify(false);
    const r = await login(form.email, form.password);
    setBusy(false);
    if (r.ok) {
      try {
        if (remember) localStorage.setItem('sk_remember_email', form.email.trim().toLowerCase());
        else localStorage.removeItem('sk_remember_email');
      } catch { /* ignore */ }
      goAfterLogin(r.user);
    }
    else { setError(r.error); setNeedsVerify(!!r.needsVerify); if (r.phone) setForm((f) => ({ ...f, phone: r.phone })); }
  };

  // Unverified account: resend a REGISTER OTP (email, or phone if we have it
  // and the user picks that tab) and jump into verification.
  const verifyNow = async (channel = 'EMAIL') => {
    const identifier = channel === 'PHONE' ? form.phone : form.email.trim().toLowerCase();
    if (channel === 'PHONE' && !/^\d{10}$/.test(identifier)) { switchTab('phone-otp'); setError('Enter your 10-digit phone number to verify by phone OTP.'); return; }
    setBusy(true); setError('');
    const r = await resendOtp({ channel, identifier, purpose: 'REGISTER' });
    setBusy(false);
    if (r.ok) setOtpStep({ ...r, purpose: 'REGISTER' });
    else setError(r.error);
  };

  const sendLoginOtp = async (e) => {
    e.preventDefault();
    const channel = tab === 'phone-otp' ? 'PHONE' : 'EMAIL';
    const identifier = channel === 'PHONE' ? form.phone : form.email.trim().toLowerCase();
    if (channel === 'PHONE' && !/^\d{10}$/.test(identifier)) { setError('Please enter a valid 10-digit mobile number.'); return; }
    if (channel === 'EMAIL' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) { setError('Please enter a valid email address.'); return; }
    setBusy(true); setError('');
    const r = await requestLoginOtp({ channel, identifier });
    setBusy(false);
    if (r.ok) setOtpStep({ ...r, purpose: 'LOGIN' });
    else setError(r.error);
  };

  if (otpStep) return (
    <AuthShell title="Verify it's you" sub="Enter the one-time password sent to you to continue securely.">
      <OtpScreen {...otpStep} onSuccess={goAfterLogin} onBack={() => setOtpStep(null)} />
    </AuthShell>
  );

  return (
    <AuthShell title="Welcome back" sub="Login to access your orders, wishlist and personalised recommendations.">
      <h1>Login</h1>
      <div className="auth-tabs auth-tabs-3" role="tablist">
        {[['password', 'Password', 'lock'], ['email-otp', 'Email OTP', 'mail'], ['phone-otp', 'Phone OTP', 'phone']].map(([t, label, icon]) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''}
            onClick={() => switchTab(t)}><Icon name={icon} size={15} /> {label}</button>
        ))}
      </div>
      {tab === 'password' ? (
        <form onSubmit={submit}>
          <label className="field">Email<input type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
          <label className="field">Password
            <span className="pw-wrap">
              <input type={showPw ? 'text' : 'password'} required value={form.password} autoComplete="current-password"
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                onKeyDown={(e) => setCapsLock(e.getModifierState?.('CapsLock') || false)}
                onKeyUp={(e) => setCapsLock(e.getModifierState?.('CapsLock') || false)}
                placeholder="Enter your password" />
              <button type="button" className="pw-toggle" onClick={() => setShowPw((v) => !v)}><Icon name="eye" size={15} /> {showPw ? 'Hide' : 'Show'}</button>
            </span></label>
          {error && <p className="error-box" role="alert"><Icon name="alert" size={17} /><span>{error}</span></p>}
          {needsVerify && (
            <div className="row-center" style={{ margin: '10px 0' }}>
              <button type="button" className="btn btn-yellow" disabled={busy} onClick={() => verifyNow('EMAIL')}>
                {busy ? 'Sending OTP…' : <><Icon name="mail" size={16} /> Verify with Email OTP</>}
              </button>
              <button type="button" className="btn" disabled={busy} onClick={() => verifyNow('PHONE')}>
                <Icon name="phone" size={16} /> Verify with Phone OTP
              </button>
            </div>
          )}
          {capsLock && <p className="field-hint danger" role="status">Caps Lock is ON — passwords are case-sensitive.</p>}
          <div className="auth-row">
            <label className="remember-check">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <span>Remember me</span>
            </label>
            <Link className="forgot-link" to="/forgot-password">Forgot password?</Link>
          </div>
          <button className="btn btn-buy big full" disabled={busy}>{busy ? 'Logging in…' : 'Login'}</button>
        </form>
      ) : tab === 'email-otp' ? (
        <form onSubmit={sendLoginOtp}>
          <label className="field">Email<input type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
          <p className="muted small">We will email you a 6-digit OTP. No password needed.</p>
          {error && <p className="error-box" role="alert"><Icon name="alert" size={17} /><span>{error}</span></p>}
          <button className="btn btn-buy big full" disabled={busy}>{busy ? 'Sending OTP…' : 'Send OTP to Email'}</button>
        </form>
      ) : (
        <form onSubmit={sendLoginOtp}>
          <label className="field">Mobile number
            <span className="phone-wrap"><span className="phone-prefix">+91</span>
              <input required value={form.phone} inputMode="numeric" maxLength={10} placeholder="9876543210"
                onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} />
            </span></label>
          <p className="muted small">We will SMS you a 6-digit OTP. No password needed.</p>
          {error && <p className="error-box" role="alert"><Icon name="alert" size={17} /><span>{error}</span></p>}
          <button className="btn btn-buy big full" disabled={busy || form.phone.length !== 10}>
            {busy ? 'Sending OTP…' : 'Send OTP to Phone'}</button>
        </form>
      )}
      <p className="auth-switch">New to ShopKart? <Link to="/register" state={location.state}>Create an account</Link></p>
      <TrustRow />
      <p className="auth-terms">By continuing, you agree to ShopKart's Terms of Use and Privacy Policy.</p>
    </AuthShell>
  );
}

export function Register() {
  const { registerAccount } = useStore();
  const navigate = useNavigate(); const location = useLocation();
  const [role, setRole] = useState('CUSTOMER');
  const [channel, setChannel] = useState('EMAIL'); // verification channel
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '', adminCode: '' });
  const [showPw, setShowPw] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [otpStep, setOtpStep] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    if (form.name.trim().length < 3) return 'Please enter your full name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Please enter a valid email address';
    if (channel === 'PHONE' && !/^\d{10}$/.test(form.phone)) return 'Phone number must be exactly 10 digits for Phone OTP verification';
    if (form.phone && !/^\d{10}$/.test(form.phone)) return 'Phone number must be exactly 10 digits';
    if (form.password.length < 6) return 'Password must be at least 6 characters';
    if (form.password !== form.confirm) return 'Passwords do not match. Please re-enter.';
    if (role === 'ADMIN' && !form.adminCode.trim()) return 'Please enter the Admin Secret Code';
    if (!agree) return 'Please accept the Terms of Use and Privacy Policy';
    return '';
  };

  const submit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setBusy(true); setError('');
    const r = await registerAccount({
      name: form.name.trim(), email: form.email, phone: form.phone,
      password: form.password, role, adminCode: form.adminCode.trim(),
      verificationChannel: channel,
    });
    setBusy(false);
    if (r.ok) setOtpStep({ ...r, purpose: 'REGISTER' });
    else setError(r.error);
  };

  if (otpStep) return (
    <AuthShell title="Almost done" sub="Verify your account with the one-time password to start shopping.">
      <OtpScreen {...otpStep}
        onSuccess={(u) => navigate(returnTo(location, u), { replace: true })}
        onBack={() => setOtpStep(null)} />
    </AuthShell>
  );

  const pwField = (label, key, placeholder) => (
    <label className="field">{label}
      <span className="pw-wrap">
        <input type={showPw ? 'text' : 'password'} required autoComplete="new-password" value={form[key]} onChange={set(key)} placeholder={placeholder} />
        <button type="button" className="pw-toggle" onClick={() => setShowPw((v) => !v)}><Icon name="eye" size={15} /> {showPw ? 'Hide' : 'Show'}</button>
      </span></label>
  );

  const pwScore = Math.min(4, (form.password.length >= 6) + (form.password.length >= 10) +
    (/[A-Z]/.test(form.password) && /[a-z]/.test(form.password)) + (/\d/.test(form.password) && /[^A-Za-z0-9]/.test(form.password)));
  const pwLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][pwScore];

  return (
    <AuthShell wide title="Looks like you're new here!"
      sub="Sign up with your email or mobile number to get started with great offers and fast delivery.">
      <form onSubmit={submit} className="register-form">
      <h1>Create your account</h1>
      <div className="role-cards">
        <button type="button" className={role === 'CUSTOMER' ? 'role-card on' : 'role-card'} onClick={() => setRole('CUSTOMER')}>
          <span className="role-icon"><Icon name="cart" size={30} strokeWidth={1.6} /></span><b>Register as Customer</b>
          <small>Browse, order, pay &amp; track delivery</small>
        </button>
        <button type="button" className={role === 'ADMIN' ? 'role-card on' : 'role-card'} onClick={() => setRole('ADMIN')}>
          <span className="role-icon"><Icon name="shield" size={30} strokeWidth={1.6} /></span><b>Register as Admin</b>
          <small>Full control: products, orders, users &amp; more</small>
        </button>
      </div>
      <div className="channel-cards" role="radiogroup" aria-label="Verification method">
        <button type="button" role="radio" aria-checked={channel === 'EMAIL'}
          className={channel === 'EMAIL' ? 'role-card on' : 'role-card'} onClick={() => setChannel('EMAIL')}>
          <span className="role-icon"><Icon name="mail" size={30} strokeWidth={1.6} /></span><b>Email OTP</b>
          <small>6-digit code sent to your email</small>
        </button>
        <button type="button" role="radio" aria-checked={channel === 'PHONE'}
          className={channel === 'PHONE' ? 'role-card on' : 'role-card'} onClick={() => setChannel('PHONE')}>
          <span className="role-icon"><Icon name="phone" size={30} strokeWidth={1.6} /></span><b>Phone OTP</b>
          <small>6-digit code sent by SMS</small>
        </button>
      </div>
      <label className="field">Full name<input required autoComplete="name" value={form.name} onChange={set('name')} placeholder="e.g. Abhishek Kumar" /></label>
      <label className="field">Email<input type="email" required autoComplete="email" value={form.email} onChange={set('email')} placeholder="you@example.com" /></label>
      <label className="field">{channel === 'PHONE' ? 'Phone (10 digits) — OTP will be sent here' : 'Phone (10 digits, optional)'}
        <span className="phone-wrap"><span className="phone-prefix">+91</span>
          <input required={channel === 'PHONE'} value={form.phone} inputMode="numeric" maxLength={10} placeholder="9876543210"
            onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} />
        </span></label>
      {pwField('Password', 'password', 'At least 6 characters')}
      {form.password && (
        <div className="pw-strength" aria-live="polite">
          <div className="pw-bars">{[1, 2, 3, 4].map((i) => <span key={i} className={i <= pwScore ? `on s${pwScore}` : ''} />)}</div>
          <small>Password strength: <b>{pwLabel}</b></small>
        </div>
      )}
      {pwField('Confirm password', 'confirm', 'Re-enter your password')}
      {form.confirm && form.password !== form.confirm && <p className="field-hint danger">Passwords do not match</p>}
      {role === 'ADMIN' && (
        <label className="field">Admin Secret Code
          <input required value={form.adminCode} onChange={set('adminCode')} placeholder="Enter the secret code" autoComplete="off" />
          <small className="field-hint">Ask the store owner for the admin secret code</small>
        </label>
      )}
      <label className="terms-check">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span>I agree to ShopKart's <Link to="/help">Terms of Use</Link> and <Link to="/about">Privacy Policy</Link></span>
      </label>
      {error && <p className="error-box" role="alert"><Icon name="alert" size={17} /><span>{error}</span></p>}
      <button className="btn btn-buy big full" disabled={busy}>
        {busy ? 'Sending OTP…' : `Register as ${role === 'ADMIN' ? 'Admin' : 'Customer'} & Send ${channel === 'PHONE' ? 'Phone' : 'Email'} OTP`}
      </button>
      <p className="auth-switch">Already have an account? <Link to="/login" state={location.state}>Login</Link></p>
      <TrustRow />
      </form>
    </AuthShell>
  );
}


export function ForgotPassword() {
  const { requestLoginOtp } = useStore();
  const navigate = useNavigate(); const location = useLocation();
  const [channel, setChannel] = useState('EMAIL');
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [otpStep, setOtpStep] = useState(null);

  const submit = async (e) => {
    e.preventDefault(); setError('');
    const idf = channel === 'PHONE' ? identifier.replace(/\D/g, '') : identifier.trim().toLowerCase();
    if (channel === 'PHONE' && !/^\d{10}$/.test(idf)) { setError('Please enter a valid 10-digit mobile number.'); return; }
    if (channel === 'EMAIL' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(idf)) { setError('Please enter a valid email address.'); return; }
    setBusy(true);
    const r = await requestLoginOtp({ channel, identifier: idf });
    setBusy(false);
    if (r.ok) setOtpStep({ ...r, purpose: 'LOGIN' });
    else setError(r.error);
  };

  if (otpStep) return (
    <AuthShell title="Verify it's you" sub="Enter the one-time password to sign in securely, then update your password from Account Settings.">
      <OtpScreen {...otpStep}
        onSuccess={(u) => navigate(returnTo(location, u), { replace: true })}
        onBack={() => setOtpStep(null)} />
    </AuthShell>
  );

  return (
    <AuthShell title="Forgot password?" sub="No problem — verify with a one-time password and sign in without your old password.">
      <h1>Reset your access</h1>
      <p className="muted small">We will send a 6-digit OTP to your registered email or mobile number. After signing in, you can set a new password from Account Settings.</p>
      <div className="auth-tabs" role="tablist" aria-label="Reset method">
        {[['EMAIL', 'Email OTP', 'mail'], ['PHONE', 'Phone OTP', 'phone']].map(([t, label, icon]) => (
          <button key={t} type="button" role="tab" aria-selected={channel === t} className={channel === t ? 'on' : ''}
            onClick={() => { setChannel(t); setError(''); }}><Icon name={icon} size={15} /> {label}</button>
        ))}
      </div>
      <form onSubmit={submit}>
        {channel === 'EMAIL' ? (
          <label className="field">Registered email
            <input type="email" required autoComplete="email" value={identifier}
              onChange={(e) => setIdentifier(e.target.value)} placeholder="you@example.com" /></label>
        ) : (
          <label className="field">Registered mobile number
            <span className="phone-wrap"><span className="phone-prefix">+91</span>
              <input required value={identifier} inputMode="numeric" maxLength={10} placeholder="9876543210"
                onChange={(e) => setIdentifier(e.target.value.replace(/\D/g, '').slice(0, 10))} />
            </span></label>
        )}
        {error && <p className="error-box" role="alert"><Icon name="alert" size={17} /><span>{error}</span></p>}
        <button className="btn btn-buy big full" disabled={busy}>
          {busy ? 'Sending OTP…' : `Send OTP to ${channel === 'PHONE' ? 'Phone' : 'Email'}`}</button>
      </form>
      <p className="auth-switch">Remembered it? <Link to="/login" state={location.state}>Back to Login</Link></p>
      <TrustRow />
    </AuthShell>
  );
}

/* ------------------------------------------------------------------ */
/* Customer dashboard: /account and its sub-views.                     */
/* Layout: .dash-layout > aside.dash-side + section.dash-main.         */
/* On mobile the sidebar becomes a top tab bar (handled in CSS).       */
/* ------------------------------------------------------------------ */

const DASH_NAV = [
  ['/account', 'Overview', 'grid', true],
  ['/account/orders', 'My Orders', 'box'],
  ['/account/wishlist', 'Wishlist', 'heart'],
  ['/account/cart', 'My Cart', 'cart'],
  ['/account/addresses', 'Addresses', 'location'],
  ['/account/payments', 'Payments', 'card'],
  ['/account/settings', 'Settings', 'user'],
];

const readAddresses = () => {
  try { const v = JSON.parse(localStorage.getItem('sk_addresses') || '[]'); return Array.isArray(v) ? v : []; }
  catch { return []; }
};

const orderDate = (v) => (v
  ? new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  : '—');

function paymentState(o) {
  const raw = String(o.paymentStatus || '').toUpperCase();
  if (raw === 'PAID' || raw === 'SUCCESS' || raw === 'COMPLETED') return ['Paid', 'paid'];
  if (raw === 'FAILED' || raw === 'REFUNDED') return [raw === 'FAILED' ? 'Failed' : 'Refunded', 'failed'];
  if (o.status === 'CANCELLED') return ['Cancelled', 'failed'];
  if (/cash|cod/i.test(o.payment || '')) return o.status === 'DELIVERED' ? ['Paid', 'paid'] : ['Pay on delivery', 'pending'];
  return raw ? ['Payment pending', 'pending'] : ['Paid', 'paid'];
}

/* ---- Video-layout account overview helpers (Worker B) ---- */

function VlbGroup({ title, children, wide = false }) {
  return (
    <section className={`vlb-group${wide ? ' vlb-group-wide' : ''}`}>
      {title && <h2 className="vlb-group-title">{title}</h2>}
      <div className="vlb-card">{children}</div>
    </section>
  );
}

// One tappable row: icon chip + label/sub + chevron (or custom right side).
function VlbRow({ icon, label, sub, to, onClick, right, danger = false }) {
  const inner = (
    <>
      <span className="vlb-row-icon"><Icon name={icon} size={19} /></span>
      <span className="vlb-row-text"><b>{label}</b>{sub && <small>{sub}</small>}</span>
      {right ?? <Icon name="chevronRight" size={17} className="vlb-row-chev" />}
    </>
  );
  const cls = `vlb-row${danger ? ' vlb-row-danger' : ''}`;
  if (to) return <Link className={cls} to={to}>{inner}</Link>;
  return <button type="button" className={cls} onClick={onClick}>{inner}</button>;
}

function VlbToggle({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label}
      className={`vlb-switch${on ? ' on' : ''}`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); onChange(!on); }}>
      <i />
    </button>
  );
}

const FAQ_ITEMS = [
  ['How do I track my order?', 'Open My Orders and tap Track / Details. You will see each stage — Order Placed, Confirmed, Shipped, Out for Delivery and Delivered — with live updates.'],
  ['How do ShopKart Coins work?', 'You earn 1 coin for every ₹100 spent, plus 100 welcome coins. 1 coin = ₹1, redeemable on your next order at checkout.'],
  ['What payment methods can I use?', 'UPI, Credit / Debit Card (both verified with a payment OTP), Razorpay when enabled, and Cash on Delivery.'],
  ['How do returns work?', 'Most items can be returned within 7 days of delivery from My Orders. Refunds go back to your original payment method in 3–5 days.'],
  ['How do I change my delivery address?', 'Go to Saved Addresses in your account, or pick a saved address at checkout. The default address is used first.'],
  ['How do I contact ShopKart support?', 'Email us at abhishek842634@gmail.com or call us on +91 9142552982. We usually reply within one business day.'],
];

function FaqModal({ open, onClose }) {
  if (!open) return null;
  return (
    <div className="vlb-modal-backdrop" role="dialog" aria-modal="true" aria-label="Help, FAQ and Terms"
      onClick={onClose}>
      <div className="vlb-modal" onClick={(e) => e.stopPropagation()}>
        <div className="vlb-modal-head">
          <h2><Icon name="info" size={20} /> Help &amp; FAQ</h2>
          <button type="button" aria-label="Close help" onClick={onClose}><Icon name="x" size={19} /></button>
        </div>
        {FAQ_ITEMS.map(([q, a]) => (
          <details key={q} className="vlb-faq"><summary>{q}</summary><p>{a}</p></details>
        ))}
        <p className="muted small" style={{ marginTop: 12 }}>
          Still need help? Email <a href="mailto:abhishek842634@gmail.com">abhishek842634@gmail.com</a> or call <a href="tel:+919142552982">+91 9142552982</a>.
        </p>
        <h3 className="vlb-modal-sub">Terms of Use &amp; Privacy</h3>
        <p className="muted small">
          By using ShopKart you agree to our Terms of Use and Privacy Policy. Prices include all taxes.
          Delivery estimates are shown at checkout. Your personal data is used only to process orders,
          payments and delivery, and card details are never stored on ShopKart.
        </p>
        <button type="button" className="btn btn-primary full" onClick={onClose}>Got it</button>
      </div>
    </div>
  );
}

const SOCIALS = [
  ['Instagram', 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17.5 6.5h.01'],
  ['Facebook', 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z'],
  ['YouTube', 'M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33zM9.75 15.02V8.48l5.75 3.27z'],
  ['X', 'M4 4l16 16M20 4L4 20'],
];

function DashOverview({ user, myOrders, wishlist, cartCount }) {
  const { recent, productById, products, toast, logout, online } = useStore();
  const navigate = useNavigate();
  const [helpOpen, setHelpOpen] = useState(false);
  const [ratings, setRatings] = useState({}); // productId -> stars chosen
  const [reviewed, setReviewed] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sk_my_reviews') || '[]'); } catch { return []; }
  });
  const [notif, setNotif] = useState(() => localStorage.getItem('sk_notif') !== '0');
  const [plus, setPlus] = useState(() => localStorage.getItem('sk_plus') === '1');
  const [language, setLanguage] = useState(() => localStorage.getItem('sk_language') || 'English');

  const active = myOrders.filter((o) => !['DELIVERED', 'CANCELLED'].includes(o.status));
  const spent = myOrders.filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  const saved = myOrders.filter((o) => o.status !== 'CANCELLED').reduce((sum, o) => sum
    + (o.items || []).reduce((n, i) => n + Math.max(0, (i.mrp || i.price || 0) - (i.price || 0)) * (i.qty || 1), 0)
    + (o.couponDiscount || 0), 0);
  const coins = 100 + Math.floor(spent / 100);
  const recentOrders = [...myOrders]
    .sort((a, b) => new Date(b.placedAt || 0) - new Date(a.placedAt || 0)).slice(0, 3);
  const firstName = (user.name || 'there').trim().split(/\s+/)[0];
  const addresses = readAddresses();

  // Recently viewed stores = brands of recently viewed products; fall back
  // to popular brands so the rail is never empty for a new shopper.
  const recentProducts = recent.map(productById).filter(Boolean);
  const storeBrands = [];
  [...recentProducts, ...[...products].sort((a, b) => (b.ratingCount || 0) - (a.ratingCount || 0))]
    .forEach((prod) => {
      if (prod.brand && !storeBrands.some((b) => b.brand === prod.brand)) {
        storeBrands.push({ brand: prod.brand, category: prod.category, image: prod.image, id: prod.id });
      }
    });

  // Rate products from delivered orders first, then any order, then views.
  const ratePool = [];
  const pushRate = (id, name, image) => {
    if (id != null && !ratePool.some((r) => String(r.id) === String(id))) ratePool.push({ id, name, image });
  };
  myOrders.filter((o) => o.status === 'DELIVERED')
    .forEach((o) => (o.items || []).forEach((i) => pushRate(i.id, i.name, i.image)));
  recentOrders.forEach((o) => (o.items || []).forEach((i) => pushRate(i.id, i.name, i.image)));
  recentProducts.forEach((prod) => pushRate(prod.id, prod.name, prod.image));
  const toRate = ratePool.slice(0, 3);

  const copyCoupon = async (code) => {
    localStorage.setItem('sk_coupon', code);
    try { await navigator.clipboard.writeText(code); } catch { /* clipboard may be unavailable */ }
    toast(`Coupon ${code} copied — it will apply in your cart`);
  };

  const submitRating = async (item) => {
    const stars = ratings[item.id] || 0;
    if (!stars) { toast('Tap the stars to rate this product first', 'info'); return; }
    const review = {
      author: user.name || 'ShopKart Customer', rating: stars,
      text: `Rated ${stars} out of 5 on ShopKart.`, date: new Date().toISOString().slice(0, 10),
    };
    let posted = false;
    if (online && /^\d+$/.test(String(item.id))) {
      try {
        await api.post(`/api/products/${item.id}/reviews`,
          { userName: review.author, rating: stars, comment: review.text, title: '' });
        posted = true;
      } catch { /* fall through to local save, same as product page */ }
    }
    if (!posted) {
      try {
        const key = `sk_reviews_${item.id}`;
        const prev = JSON.parse(localStorage.getItem(key) || '[]');
        localStorage.setItem(key, JSON.stringify([review, ...prev]));
      } catch { /* storage unavailable */ }
    }
    const next = [...new Set([...reviewed, String(item.id)])];
    setReviewed(next);
    localStorage.setItem('sk_my_reviews', JSON.stringify(next));
    toast(`Thanks! You rated ${item.name} ${stars} star${stars > 1 ? 's' : ''}`);
  };

  return (
    <div className="vlb-account">
      {/* Header: Hey, <Name> + Help */}
      <div className="vlb-acct-head">
        <span className="avatar vlb-acct-avatar">{(user.name || 'S').charAt(0).toUpperCase()}</span>
        <span className="vlb-acct-identity">
          <h1>Hey, {firstName}</h1>
          <small>{user.email}{user.role === 'ADMIN' ? ' · Admin account' : ''}</small>
        </span>
        <button type="button" className="vlb-help-btn" onClick={() => setHelpOpen(true)}>
          <Icon name="info" size={17} /> Help
        </button>
      </div>

      {/* ShopKart Coins */}
      <section className="vlb-coins">
        <span className="vlb-coin-badge" aria-hidden="true">S</span>
        <div className="vlb-coins-text">
          <small>ShopKart Coins balance</small>
          <b>{coins.toLocaleString('en-IN')} coins</b>
          <span>100 welcome coins + 1 coin per ₹100 spent. 1 coin = ₹1 off your next order at checkout.</span>
        </div>
        <button type="button" className="vlb-coins-btn"
          onClick={() => toast(`You have ${coins} coins worth ${formatINR(coins)} — redeem them at checkout`)}>
          Redeem
        </button>
      </section>

      {/* My Orders / My Wishlist action cards */}
      <div className="vlb-action-cards">
        <Link to="/account/orders" className="vlb-action-card">
          <span className="vlb-action-icon"><Icon name="box" size={22} /></span>
          <b>My Orders</b>
          <small>{myOrders.length} order{myOrders.length === 1 ? '' : 's'}{active.length ? ` · ${active.length} on the way` : ''}</small>
        </Link>
        <Link to="/account/wishlist" className="vlb-action-card">
          <span className="vlb-action-icon"><Icon name="heart" size={22} /></span>
          <b>My Wishlist</b>
          <small>{wishlist.length} saved item{wishlist.length === 1 ? '' : 's'}</small>
        </Link>
      </div>

      <div className="vlb-mini-stats">
        <Link to="/account/cart"><Icon name="cart" size={17} /><b>{cartCount}</b><small>Cart items</small></Link>
        <Link to="/account/payments"><Icon name="cash" size={17} /><b>{formatINR(spent)}</b><small>Total spent</small></Link>
        <Link to="/account/orders"><Icon name="percent" size={17} /><b>{formatINR(saved)}</b><small>Total saved</small></Link>
      </div>

      <div className="vlb-acct-grid">
        {/* Finance options */}
        <VlbGroup title="Finance Options">
          <VlbRow icon="card" label="No-Cost EMI" to="/account/payments"
            sub={spent >= 3000 ? `From ${formatINR(emiPerMonth(Math.max(spent, 3000)))}/month × 12 on big orders` : 'Split big orders into easy monthly payments'} />
          <VlbRow icon="clock" label="ShopKart Pay Later" to="/account/payments"
            sub="Buy now, pay next month — check your limit" />
          <VlbRow icon="percent" label="ShopKart Cashback Card" to="/account/payments"
            sub="Earn up to 5% cashback on every order" />
        </VlbGroup>

        {/* Coupons & offers */}
        <VlbGroup title="Coupons & Offers">
          {Object.entries(coupons).map(([code, c]) => (
            <div key={code} className="vlb-row vlb-coupon-row">
              <span className="vlb-row-icon"><Icon name="tag" size={19} /></span>
              <span className="vlb-row-text"><b>{code}</b><small>{c.label}</small></span>
              <button type="button" className="vlb-copy-btn" onClick={() => copyCoupon(code)}>
                <Icon name="copy" size={14} /> Copy
              </button>
            </div>
          ))}
        </VlbGroup>

        {/* Recently viewed stores */}
        <VlbGroup title="Recently Viewed Stores" wide>
          <div className="vlb-store-rail">
            {storeBrands.slice(0, 8).map((store) => (
              <Link key={store.brand} className="vlb-store"
                to={`/products?brand=${encodeURIComponent(store.brand)}`}>
                <span className="vlb-store-img"><ProductImg src={store.image} id={store.id} /></span>
                <b>{store.brand}</b><small>{store.category}</small>
              </Link>
            ))}
          </div>
          {!recentProducts.length && <p className="vlb-group-note">Stores you visit will appear here. Showing popular stores for now.</p>}
        </VlbGroup>

        {/* Ratings & reviews */}
        <VlbGroup title="Ratings & Reviews" wide>
          {!toRate.length ? (
            <div className="vlb-row vlb-row-static">
              <span className="vlb-row-icon"><Icon name="star" size={19} /></span>
              <span className="vlb-row-text"><b>Nothing to rate yet</b>
                <small>Products from your delivered orders will appear here for rating.</small></span>
              <Link className="btn btn-small" to="/products">Shop Now</Link>
            </div>
          ) : toRate.map((item) => {
            const done = reviewed.includes(String(item.id));
            const chosen = ratings[item.id] || 0;
            return (
              <div key={item.id} className="vlb-rate-row">
                <Link to={`/product/${item.id}`} className="vlb-rate-thumb"><ProductImg src={item.image} id={item.id} /></Link>
                <span className="vlb-row-text">
                  <Link to={`/product/${item.id}`}><b>{item.name}</b></Link>
                  <small>{done ? 'Thanks for your review' : 'How was this product?'}</small>
                </span>
                {done ? (
                  <span className="vlb-rated"><Icon name="checkCircle" size={17} /> Rated</span>
                ) : (
                  <span className="vlb-rate-actions">
                    <span className="vlb-stars" role="radiogroup" aria-label={`Rate ${item.name}`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button key={n} type="button" role="radio" aria-checked={chosen === n}
                          aria-label={`${n} star${n > 1 ? 's' : ''}`}
                          className={n <= chosen ? 'on' : ''}
                          onClick={() => setRatings((r) => ({ ...r, [item.id]: n }))}>
                          <Icon name="star" size={20} filled={n <= chosen} />
                        </button>
                      ))}
                    </span>
                    <button type="button" className="btn btn-small btn-primary"
                      disabled={!chosen} onClick={() => submitRating(item)}>Submit</button>
                  </span>
                )}
              </div>
            );
          })}
        </VlbGroup>

        {/* Profile settings */}
        <VlbGroup title="Profile Settings">
          <VlbRow icon="user" label="Edit Profile" sub={`${user.name} · ${user.phone || 'Add your phone number'}`} to="/account/settings" />
          <VlbRow icon="location" label="Saved Addresses"
            sub={addresses.length ? `${addresses.length} saved · default: ${addresses[0].city} ${addresses[0].pincode}` : 'Add an address at checkout'}
            to="/account/addresses" />
          <div className="vlb-row vlb-row-static">
            <span className="vlb-row-icon"><Icon name="globe" size={19} /></span>
            <span className="vlb-row-text"><b>Language</b><small>App &amp; email language</small></span>
            <select className="vlb-select" value={language} aria-label="Language"
              onChange={(e) => { setLanguage(e.target.value); localStorage.setItem('sk_language', e.target.value); toast(`Language set to ${e.target.value}`); }}>
              {['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Bengali', 'Marathi'].map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>
          <div className="vlb-row vlb-row-static">
            <span className="vlb-row-icon"><Icon name="bell" size={19} /></span>
            <span className="vlb-row-text"><b>Notifications</b><small>Order updates, offers &amp; price drops</small></span>
            <VlbToggle label="Notifications" on={notif}
              onChange={(v) => { setNotif(v); localStorage.setItem('sk_notif', v ? '1' : '0'); toast(v ? 'Notifications on' : 'Notifications off', 'info'); }} />
          </div>
          <div className="vlb-row vlb-row-static">
            <span className="vlb-row-icon"><Icon name="bolt" size={19} /></span>
            <span className="vlb-row-text"><b>ShopKart Plus Subscription</b>
              <small>{plus ? 'Active — free delivery & early access to sales' : 'Free delivery & early access to sales'}</small></span>
            <VlbToggle label="ShopKart Plus subscription" on={plus}
              onChange={(v) => { setPlus(v); localStorage.setItem('sk_plus', v ? '1' : '0'); toast(v ? 'Welcome to ShopKart Plus' : 'ShopKart Plus turned off', 'info'); }} />
          </div>
        </VlbGroup>

        {/* Payments, privacy, earn, help */}
        <VlbGroup title="Payments & More">
          <VlbRow icon="wallet" label="Payments & Wallets" sub="UPI, cards, Razorpay & payment history" to="/account/payments" />
          <VlbRow icon="shield" label="Privacy & Security" sub="Sign-in, OTP verification & your data"
            onClick={() => setHelpOpen(true)} />
          <VlbRow icon="store" label="Earn with ShopKart" sub="Sell on ShopKart and reach crores of shoppers"
            onClick={() => {
              if (user.role === 'ADMIN') navigate('/admin');
              else { toast('Register as Admin / Seller to start selling on ShopKart', 'info'); navigate('/register'); }
            }} />
          <VlbRow icon="info" label="FAQ & Terms" sub="Help, returns, Terms of Use & Privacy Policy"
            onClick={() => setHelpOpen(true)} />
        </VlbGroup>

        {/* My activity */}
        <VlbGroup title="My Activity" wide>
          {recentOrders.length ? recentOrders.map((o) => (
            <Link key={o.id} className="vlb-row" to={`/orders/${o.id}`}>
              <span className="vlb-activity-thumbs">
                {(o.items || []).slice(0, 2).map((i) => <ProductImg key={i.id} src={i.image} id={i.id} />)}
              </span>
              <span className="vlb-row-text">
                <b>Order {o.id}</b>
                <small>{orderDate(o.placedAt)} · {(o.items || []).reduce((n, i) => n + (i.qty || 1), 0)} item(s) · {formatINR(o.total)}</small>
              </span>
              <span className={statusClass(o.status)}>{stageLabel(o.status)}</span>
              <Icon name="chevronRight" size={17} className="vlb-row-chev" />
            </Link>
          )) : (
            <div className="vlb-row vlb-row-static">
              <span className="vlb-row-icon"><Icon name="box" size={19} /></span>
              <span className="vlb-row-text"><b>No recent activity</b>
                <small>Your orders and recently viewed products will show up here.</small></span>
              <Link className="btn btn-small" to="/products">Start Shopping</Link>
            </div>
          )}
          {recentProducts.length > 0 && (
            <VlbRow icon="eye" label="Recently Viewed Products"
              sub={`${recentProducts.length} product${recentProducts.length === 1 ? '' : 's'} you looked at`}
              to="/products" />
          )}
        </VlbGroup>
      </div>

      {/* Follow us */}
      <div className="vlb-follow">
        <span>Follow Us</span>
        <span className="vlb-socials">
          {SOCIALS.map(([name, path]) => (
            <button key={name} type="button" aria-label={`ShopKart on ${name}`}
              onClick={() => toast(`Follow @ShopKart on ${name} for offers and new launches`, 'info')}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={path} />
              </svg>
            </button>
          ))}
        </span>
      </div>

      <button type="button" className="vlb-logout" onClick={() => { logout(); navigate('/'); }}>
        <Icon name="lock" size={17} /> Logout
      </button>
      <p className="vlb-made-in">Made for shoppers across India</p>

      <FaqModal open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}

function DashAddresses() {
  const [addresses, setAddresses] = useState(readAddresses);
  const persist = (list) => { setAddresses(list); localStorage.setItem('sk_addresses', JSON.stringify(list)); };
  const makeDefault = (i) => persist([addresses[i], ...addresses.filter((_, j) => j !== i)]);
  const remove = (i) => persist(addresses.filter((_, j) => j !== i));
  return (
    <>
      <div className="dash-panel-head dash-view-head">
        <h2>Saved Addresses ({addresses.length})</h2>
        <Link className="btn btn-small btn-primary" to="/checkout"><Icon name="plus" size={14} /> Add at Checkout</Link>
      </div>
      {!addresses.length ? (
        <EmptyState icon="location" title="No saved addresses yet">
          <p>Addresses you use at checkout are saved here automatically for faster ordering.</p>
          <Link className="btn btn-primary" to="/products">Continue Shopping</Link>
        </EmptyState>
      ) : (
        <div className="dash-address-grid">
          {addresses.map((a, i) => (
            <article key={`${a.name}-${a.pincode}-${i}`} className="panel dash-address-card">
              <div className="dash-address-head">
                <b><Icon name="home" size={16} /> {a.name}</b>
                {i === 0 && <span className="chip">Default</span>}
              </div>
              <p>{a.line}<br />{a.city}, {a.state} — {a.pincode}</p>
              <p className="muted"><Icon name="phone" size={14} /> {a.phone}</p>
              <div className="row">
                {i !== 0 && <button type="button" className="btn btn-small" onClick={() => makeDefault(i)}>Set as default</button>}
                <button type="button" className="btn btn-small btn-danger" onClick={() => remove(i)}>Remove</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

function DashPayments({ myOrders }) {
  const rows = [...myOrders].sort((a, b) => new Date(b.placedAt || 0) - new Date(a.placedAt || 0));
  const paidTotal = rows.filter((o) => paymentState(o)[1] === 'paid')
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  return (
    <>
      <div className="dash-panel-head dash-view-head">
        <h2>Payments</h2>
        <span className="chip"><Icon name="shield" size={14} /> Paid so far: {formatINR(paidTotal)}</span>
      </div>
      {!rows.length ? (
        <EmptyState icon="card" title="No payments yet">
          <p>Payments for your orders — UPI, card, Razorpay or Cash on Delivery — will appear here.</p>
          <Link className="btn btn-primary" to="/products">Start Shopping</Link>
        </EmptyState>
      ) : (
        <section className="panel dash-panel">
          <div className="table-wrap"><table className="table dash-payments-table">
            <thead><tr><th>Order</th><th>Method</th><th>Amount</th><th>Status</th><th>Date</th><th /></tr></thead>
            <tbody>{rows.map((o) => {
              const [label, tone] = paymentState(o);
              return (
                <tr key={o.id}>
                  <td><Link to={`/orders/${o.id}`}><b>{o.id}</b></Link>
                    {o.transactionId && <><br /><small className="muted">Txn {o.transactionId}</small></>}</td>
                  <td>{o.payment || '—'}</td>
                  <td><b>{formatINR(o.total)}</b></td>
                  <td><span className={`pay-status ${tone}`}>{label}</span></td>
                  <td>{orderDate(o.placedAt)}</td>
                  <td><Link className="btn btn-small" to={`/orders/${o.id}`}>Details</Link></td>
                </tr>
              );
            })}</tbody>
          </table></div>
          <p className="muted small"><Icon name="lock" size={14} /> Payments are verified securely. Card details are never stored on ShopKart.</p>
        </section>
      )}
    </>
  );
}

function DashSettings({ user, myOrders, wishlist, addresses }) {
  const { logout } = useStore();
  const navigate = useNavigate();
  const details = [
    ['user', 'Full name', user.name],
    ['mail', 'Email', user.email],
    ['phone', 'Phone', user.phone || 'Not added'],
    ['shield', 'Account role', user.role === 'ADMIN' ? 'Admin' : 'Customer'],
  ];
  return (
    <>
      <h2 className="dash-view-title">Account Settings</h2>
      <div className="dash-settings-grid">
        <section className="panel dash-panel dash-profile-card">
          <div className="avatar dash-avatar">{(user.name || 'S').charAt(0).toUpperCase()}</div>
          <h3>{user.name}</h3>
          <p className="muted">{user.email}{user.phone ? <> · <Icon name="phone" size={13} /> {user.phone}</> : ''}</p>
          <span className="chip">{user.role}</span>
          <div className="row-center">
            {user.role === 'ADMIN' ? (<>
              <Link className="btn btn-small" to="/admin"><Icon name="chart" size={15} /> Admin Dashboard</Link>
              <Link className="btn btn-small" to="/admin?tab=Orders"><Icon name="truck" size={15} /> Manage Orders ({myOrders.length})</Link>
              <Link className="btn btn-small" to="/admin?tab=Products"><Icon name="box" size={15} /> Manage Products</Link>
            </>) : (<>
              <Link className="btn btn-small" to="/account/orders"><Icon name="box" size={15} /> Orders ({myOrders.length})</Link>
              <Link className="btn btn-small" to="/account/wishlist"><Icon name="heart" size={15} /> Wishlist ({wishlist.length})</Link>
            </>)}
          </div>
          <button type="button" className="btn btn-danger" onClick={() => { logout(); navigate('/'); }}>
            <Icon name="lock" size={15} /> Logout
          </button>
        </section>
        <section className="panel dash-panel">
          <h3>Profile Information</h3>
          <dl className="dash-detail-list">
            {details.map(([icon, label, value]) => (
              <div key={label} className="dash-detail-row">
                <dt><Icon name={icon} size={16} /> {label}</dt><dd>{value}</dd>
              </div>
            ))}
          </dl>
          <h3>Manage</h3>
          <div className="dash-manage-links">
            {user.role === 'ADMIN' ? (<>
              <Link to="/admin?tab=Users"><Icon name="users" size={16} /> Manage users<Icon name="chevronRight" size={15} /></Link>
              <Link to="/admin?tab=Payments"><Icon name="card" size={16} /> Payments &amp; reports<Icon name="chevronRight" size={15} /></Link>
            </>) : (<>
              <Link to="/account/addresses"><Icon name="location" size={16} /> Saved addresses ({addresses.length})<Icon name="chevronRight" size={15} /></Link>
              <Link to="/account/payments"><Icon name="card" size={16} /> Payment history<Icon name="chevronRight" size={15} /></Link>
            </>)}
            <Link to="/login" state={{ from: '/account/settings' }}><Icon name="lock" size={16} /> Sign-in &amp; OTP verification<Icon name="chevronRight" size={15} /></Link>
            <Link to="/register"><Icon name="user" size={16} /> Create another account<Icon name="chevronRight" size={15} /></Link>
          </div>
          <p className="muted small">To update your name, email or phone, sign in again with OTP verification, or contact ShopKart support at abhishek842634@gmail.com or +91 9142552982.</p>
        </section>
      </div>
    </>
  );
}

export function Dashboard({ view = 'overview' }) {
  const { user, logout, myOrders, wishlist, cartCount } = useStore();
  const navigate = useNavigate();
  const addresses = useMemo(readAddresses, [view]);

  if (!user) return (
    <main className="page dash-page">
      <div className="dash-login panel">
        <span className="dash-login-icon"><Icon name="user" size={30} strokeWidth={1.6} /></span>
        <h1>Login to your ShopKart account</h1>
        <p className="muted">Your dashboard brings together your orders, delivery tracking, wishlist, cart, saved addresses and payments.</p>
        <ul className="dash-login-benefits">
          <li><Icon name="box" size={16} /> Live order &amp; delivery tracking</li>
          <li><Icon name="heart" size={16} /> Wishlist and cart, saved for you</li>
          <li><Icon name="tag" size={16} /> Coupons, offers and No-Cost EMI</li>
        </ul>
        <div className="row-center">
          <Link className="btn btn-buy" to="/login" state={{ from: '/account' }}>Login</Link>
          <Link className="btn btn-yellow" to="/register">Create an account</Link>
        </div>
      </div>
    </main>
  );

  const badges = {
    '/account/orders': myOrders.length,
    '/account/wishlist': wishlist.length,
    '/account/cart': cartCount,
    '/account/addresses': addresses.length,
  };

  return (
    <main className="page dash-page">
      <div className="dash-layout">
        <aside className="dash-side">
          <div className="dash-side-user">
            <span className="avatar dash-side-avatar">{(user.name || 'S').charAt(0).toUpperCase()}</span>
            <span className="dash-side-identity">
              <b>{user.name}</b>
              <small>{user.email}</small>
              <span className="chip dash-role-chip">{user.role === 'ADMIN' ? 'Admin' : 'Customer'}</span>
            </span>
          </div>
          <nav className="dash-nav" aria-label="Account">
            {(user.role === 'ADMIN'
              ? [['/admin', 'Admin Dashboard', 'chart'], ['/admin?tab=Products', 'Manage Products', 'box'], ['/admin?tab=Orders', 'Manage Orders', 'truck'], ['/admin?tab=Users', 'Manage Users', 'users'], ['/account/settings', 'Profile & Settings', 'user']]
              : DASH_NAV).map(([to, label, icon, end]) => (
              <NavLink key={to} to={to} end={!!end}
                className={({ isActive }) => `dash-nav-link${isActive ? ' on' : ''}`}>
                <Icon name={icon} size={18} />
                <span>{label}</span>
                {badges[to] > 0 && <em className="dash-nav-badge">{badges[to]}</em>}
              </NavLink>
            ))}
            {user.role === 'ADMIN' && (
              <NavLink to="/admin" className={({ isActive }) => `dash-nav-link${isActive ? ' on' : ''}`}>
                <Icon name="chart" size={18} /><span>Admin Dashboard</span>
              </NavLink>
            )}
          </nav>
          <button type="button" className="dash-logout" onClick={() => { logout(); navigate('/'); }}>
            <Icon name="lock" size={17} /> Logout
          </button>
        </aside>
        <section className="dash-main">
          {view === 'overview' && <DashOverview user={user} myOrders={myOrders} wishlist={wishlist} cartCount={cartCount} />}
          {view === 'orders' && <div className="dash-embed"><OrdersContent embedded /></div>}
          {view === 'wishlist' && <div className="dash-embed"><WishlistContent embedded /></div>}
          {view === 'cart' && <div className="dash-embed"><CartContent embedded /></div>}
          {view === 'addresses' && <DashAddresses />}
          {view === 'payments' && <DashPayments myOrders={myOrders} />}
          {view === 'settings' && <DashSettings user={user} myOrders={myOrders} wishlist={wishlist} addresses={addresses} />}
        </section>
      </div>
    </main>
  );
}

// Legacy /profile now opens the dashboard settings view.
export function Profile() {
  return <Dashboard view="settings" />;
}
