import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { normalizePhone, STAGES, stageLabel, useStore } from '../context/StoreContext.jsx';
import { EmptyState, Icon, Logo, ProductCard, ProductImg } from '../components/ui.jsx';
import OtpScreen from '../components/Otp.jsx';
import PaymentOtp from '../components/PaymentOtp.jsx';
import { coupons, deliveryDate, emiPerMonth, formatINR, heroImages } from '../data/catalog.js';

export function priceSummary(cartDetailed, couponCode) {
  const mrpTotal = cartDetailed.reduce((s, i) => s + i.product.mrp * i.qty, 0);
  const subtotal = cartDetailed.reduce((s, i) => s + i.product.price * i.qty, 0);
  const coupon = couponCode ? coupons[couponCode] : null;
  const couponValid = coupon && subtotal >= coupon.min;
  const couponDiscount = couponValid ? coupon.apply(subtotal) : 0;
  let delivery = subtotal === 0 || subtotal >= 499 ? 0 : 49;
  if (couponValid && coupon.freeShip) delivery = 0;
  const total = subtotal - couponDiscount + delivery;
  return { mrpTotal, subtotal, discount: mrpTotal - subtotal, delivery, couponDiscount, couponValid, total, savings: mrpTotal - total };
}

function SummaryBox({ s, couponCode }) {
  return (
    <div className="summary">
      <h3>Price Details</h3>
      <div><span>Price (MRP total)</span><b>{formatINR(s.mrpTotal)}</b></div>
      <div><span>Discount</span><b className="green">− {formatINR(s.discount)}</b></div>
      {couponCode && <div><span>Coupon ({couponCode})</span><b className="green">{s.couponValid ? `− ${formatINR(s.couponDiscount)}` : 'not applied'}</b></div>}
      <div><span>Delivery charges</span><b className={s.delivery === 0 ? 'green' : ''}>{s.delivery === 0 ? 'FREE' : formatINR(s.delivery)}</b></div>
      <div className="summary-total"><span>Total Amount</span><b>{formatINR(s.total)}</b></div>
      <p className="green">You will save {formatINR(s.savings)} on this order</p>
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

export function Cart() {
  const { cartDetailed, setQty, removeFromCart, toggleWishlist, toast } = useStore();
  const [couponInput, setCouponInput] = useState('');
  const [couponCode, setCouponCode] = useState(() => localStorage.getItem('sk_coupon') || '');
  const s = priceSummary(cartDetailed, couponCode);
  const navigate = useNavigate();

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!coupons[code]) { toast('Invalid coupon code', 'error'); return; }
    if (s.subtotal < coupons[code].min) { toast(`${code} needs a minimum order of ${formatINR(coupons[code].min)}`, 'error'); return; }
    setCouponCode(code); localStorage.setItem('sk_coupon', code); toast(`Coupon ${code} applied`);
  };

  if (!cartDetailed.length) return (
    <main className="page">
      <EmptyState icon="cart" title="Your cart is empty">
        <p>Add items to it now.</p>
        <Link className="btn btn-primary" to="/products">Shop Now</Link>
      </EmptyState>
    </main>
  );

  return (
    <main className="page">
      <h1>My Cart ({cartDetailed.reduce((n, i) => n + i.qty, 0)} items)</h1>
      <div className="two-col">
        <section className="panel">
          {cartDetailed.map(({ product: p, qty }) => (
            <article key={p.id} className="cart-item">
              <Link to={`/product/${p.id}`}><ProductImg p={p} /></Link>
              <div className="cart-item-info">
                <Link to={`/product/${p.id}`}><b>{p.name}</b></Link>
                <span className="muted">{p.brand} · {p.category} · Sold by {p.seller || 'ShopKart Retail'}</span>
                <span className="green small">Delivery by {deliveryDate(3)}{p.price >= 499 ? ' · FREE' : ''}</span>
                <div><b>{formatINR(p.price * qty)}</b> <s className="muted">{formatINR(p.mrp * qty)}</s> <span className="green">{Math.round((1 - p.price / p.mrp) * 100)}% off</span></div>
                <div className="cart-actions">
                  <div className="stepper"><button type="button" aria-label="Decrease quantity" onClick={() => setQty(p.id, qty - 1)}><Icon name="minus" size={15} /></button><b>{qty}</b><button type="button" aria-label="Increase quantity" onClick={() => setQty(p.id, Math.min(10, qty + 1))}><Icon name="plus" size={15} /></button></div>
                  <button type="button" className="link" onClick={() => { toggleWishlist(p.id); removeFromCart(p.id); }}>Save for later</button>
                  <button type="button" className="link danger" onClick={() => removeFromCart(p.id)}>Remove</button>
                </div>
              </div>
            </article>
          ))}
          <div className="coupon-row">
            <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Coupon code (try FIRST10)" />
            <button className="btn btn-small" onClick={applyCoupon}>Apply</button>
            {couponCode && <span className="chip"><Icon name="check" size={13} /> {couponCode} <button type="button" aria-label="Remove coupon" onClick={() => { setCouponCode(''); localStorage.removeItem('sk_coupon'); }}><Icon name="x" size={13} /></button></span>}
          </div>
          <p className="muted small">Coupons: FIRST10 (10% up to ₹500, min ₹999) · FESTIVE20 (20% up to ₹2,000, min ₹2,999) · FREESHIP</p>
        </section>
        <aside>
          <SummaryBox s={s} couponCode={couponCode} />
          <button className="btn btn-buy big full" onClick={() => navigate('/checkout')}>Place Order →</button>
        </aside>
      </div>
    </main>
  );
}

export function Wishlist() {
  const { wishlist, productById, addToCart, toggleWishlist } = useStore();
  const items = wishlist.map(productById).filter(Boolean);
  return (
    <main className="page"><h1>My Wishlist ({items.length})</h1>
      {!items.length ? <EmptyState icon="heart" title="Nothing saved yet"><p>Tap the heart on any product to save it here.</p><Link className="btn btn-primary" to="/products">Browse Products</Link></EmptyState>
      : <div className="grid">{items.map((p) => (
        <div key={p.id} className="wish-wrap"><ProductCard p={p} />
          <div className="row-center"><button className="btn btn-small" onClick={() => { addToCart(p.id); toggleWishlist(p.id); }}>Move to Cart</button></div>
        </div>))}</div>}
    </main>
  );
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
  const s = priceSummary(cartDetailed, couponCode);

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
    subtotal: s.subtotal, delivery: s.delivery,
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
    localStorage.removeItem('sk_coupon');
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
      localStorage.removeItem('sk_coupon');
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
            <p className="error-box"><Icon name="alert" size={17} /><span>{pendingVerify.message}</span></p>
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
          <h2>2. Payment Method</h2>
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
          {error && <p className="error-box"><Icon name="alert" size={17} /><span>{error}</span></p>}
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

export function Orders() {
  const { user, myOrders, addToCart } = useStore();
  const live = useLiveOrders();
  if (!user) return <main className="page"><EmptyState icon="box" title="Login to see your orders"><p>Your orders and delivery tracking will appear here.</p><Link className="btn btn-primary" to="/login">Login</Link></EmptyState></main>;
  return (
    <main className="page">
      <div className="page-head"><h1>My Orders ({myOrders.length})</h1><LiveUpdates {...live} /></div>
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
    </main>
  );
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
          {o.status === 'CANCELLED' ? <p className="error-box">This order was cancelled.</p> : (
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
  const [form, setForm] = useState({ email: '', password: '', phone: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [needsVerify, setNeedsVerify] = useState(false);
  const [otpStep, setOtpStep] = useState(null); // OTP screen props from StoreContext

  const goAfterLogin = (u) => navigate(location.state?.from || (u.role === 'ADMIN' ? '/admin' : '/'));
  const switchTab = (t) => { setTab(t); setError(''); setNeedsVerify(false); };

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError(''); setNeedsVerify(false);
    const r = await login(form.email, form.password);
    setBusy(false);
    if (r.ok) goAfterLogin(r.user);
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
          <label className="field">Email<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
          <label className="field">Password
            <span className="pw-wrap">
              <input type={showPw ? 'text' : 'password'} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
              <button type="button" className="pw-toggle" onClick={() => setShowPw((v) => !v)}><Icon name="eye" size={15} /> {showPw ? 'Hide' : 'Show'}</button>
            </span></label>
          {error && <p className="error-box"><Icon name="alert" size={17} /><span>{error}</span></p>}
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
          <button className="btn btn-buy big full" disabled={busy}>{busy ? 'Logging in…' : 'Login'}</button>
        </form>
      ) : tab === 'email-otp' ? (
        <form onSubmit={sendLoginOtp}>
          <label className="field">Email<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
          <p className="muted small">We will email you a 6-digit OTP. No password needed.</p>
          {error && <p className="error-box"><Icon name="alert" size={17} /><span>{error}</span></p>}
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
          {error && <p className="error-box"><Icon name="alert" size={17} /><span>{error}</span></p>}
          <button className="btn btn-buy big full" disabled={busy || form.phone.length !== 10}>
            {busy ? 'Sending OTP…' : 'Send OTP to Phone'}</button>
        </form>
      )}
      <p className="auth-switch">New to ShopKart? <Link to="/register">Create an account</Link></p>
      <TrustRow />
      <p className="auth-terms">By continuing, you agree to ShopKart's Terms of Use and Privacy Policy.</p>
    </AuthShell>
  );
}

export function Register() {
  const { registerAccount } = useStore();
  const navigate = useNavigate();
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
        onSuccess={(u) => navigate(u.role === 'ADMIN' ? '/admin' : '/')}
        onBack={() => setOtpStep(null)} />
    </AuthShell>
  );

  const pwField = (label, key, placeholder) => (
    <label className="field">{label}
      <span className="pw-wrap">
        <input type={showPw ? 'text' : 'password'} required value={form[key]} onChange={set(key)} placeholder={placeholder} />
        <button type="button" className="pw-toggle" onClick={() => setShowPw((v) => !v)}><Icon name="eye" size={15} /> {showPw ? 'Hide' : 'Show'}</button>
      </span></label>
  );

  const pwScore = Math.min(4, (form.password.length >= 6) + (form.password.length >= 10) +
    (/[A-Z]/.test(form.password) && /[a-z]/.test(form.password)) + (/\d/.test(form.password) && /[^A-Za-z0-9]/.test(form.password)));
  const pwLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][pwScore];

  return (
    <AuthShell wide title="Looks like you're new here!"
      sub="Sign up with your email or mobile number to get started with great offers and fast delivery.">
      <form onSubmit={submit}>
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
      <label className="field">Full name<input required value={form.name} onChange={set('name')} placeholder="e.g. Abhishek Kumar" /></label>
      <label className="field">Email<input type="email" required value={form.email} onChange={set('email')} placeholder="you@example.com" /></label>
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
        <span>I agree to ShopKart's <a href="#" onClick={(e) => e.preventDefault()}>Terms of Use</a> and <a href="#" onClick={(e) => e.preventDefault()}>Privacy Policy</a></span>
      </label>
      {error && <p className="error-box"><Icon name="alert" size={17} /><span>{error}</span></p>}
      <button className="btn btn-buy big full" disabled={busy}>
        {busy ? 'Sending OTP…' : `Register as ${role === 'ADMIN' ? 'Admin' : 'Customer'} & Send ${channel === 'PHONE' ? 'Phone' : 'Email'} OTP`}
      </button>
      <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
      <TrustRow />
      </form>
    </AuthShell>
  );
}

export function Profile() {
  const { user, logout, myOrders, wishlist } = useStore();
  const navigate = useNavigate();
  const addresses = useMemo(() => { try { return JSON.parse(localStorage.getItem('sk_addresses') || '[]'); } catch { return []; } }, []);
  if (!user) return <main className="page"><EmptyState icon="user" title="Please login"><Link className="btn btn-primary" to="/login">Login</Link></EmptyState></main>;
  return (
    <main className="page"><h1>My Profile</h1>
      <div className="two-col">
        <section className="panel profile-card">
          <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
          <h2>{user.name}</h2><p className="muted">{user.email}{user.phone ? <> · <Icon name="phone" size={13} /> {user.phone}</> : ''}</p>
          <span className="chip">{user.role}</span>
          <div className="row-center"><Link className="btn btn-small" to="/orders"><Icon name="box" size={15} /> Orders ({myOrders.length})</Link>
          <Link className="btn btn-small" to="/wishlist"><Icon name="heart" size={15} /> Wishlist ({wishlist.length})</Link>
          {user.role === 'ADMIN' && <Link className="btn btn-small" to="/admin"><Icon name="chart" size={15} /> Admin</Link>}</div>
          <button className="btn btn-danger" onClick={() => { logout(); navigate('/'); }}>Logout</button>
        </section>
        <section className="panel"><h2>Saved Addresses</h2>
          {!addresses.length ? <p className="muted">No saved addresses yet — they are saved automatically at checkout.</p>
          : addresses.map((a, i) => <div key={i} className="address-card"><b>{a.name}</b><br />{a.line}<br />{a.city}, {a.state} — {a.pincode}<br /><Icon name="phone" size={14} /> {a.phone}</div>)}
        </section>
      </div>
    </main>
  );
}
