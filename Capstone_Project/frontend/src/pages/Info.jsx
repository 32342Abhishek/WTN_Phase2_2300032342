import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/ui.jsx';

export const CONTACT_EMAIL = 'abhishek842634@gmail.com';
export const CONTACT_PHONE = '+91 9142552982';
export const CONTACT_PHONE_HREF = 'tel:+919142552982';

const VALUES = [
  ['shield', 'Genuine products', 'Every product on ShopKart is quality-checked and sold with brand warranty wherever the brand offers one.'],
  ['truck', 'Fast, tracked delivery', 'Orders are packed quickly and tracked stage by stage — placed, confirmed, shipped, out for delivery and delivered.'],
  ['wallet', 'Payments your way', 'Pay with UPI, credit or debit card, netbanking, or cash on delivery. Card and UPI payments are verified with a secure OTP.'],
  ['refresh', 'Easy returns', 'Changed your mind? Most items can be returned within 7 days of delivery, with refunds to your original payment method.'],
];

export function About() {
  return (
    <main className="page info-page">
      <section className="info-hero">
        <h1>About ShopKart</h1>
        <p className="info-tagline">Shop smart, live better.</p>
        <p>
          ShopKart is an online shopping platform built to make everyday buying simple,
          honest and enjoyable — genuine products, clear prices, secure payments and
          delivery you can track at every step. From phones and electronics to fashion,
          home essentials and books, everything is arranged so you can find what you
          need in seconds and check out with confidence.
        </p>
        <p>
          We are based in Bengaluru, India, and we ship across the country. Whether you
          are ordering your first smartphone or restocking your home, our promise stays
          the same: quality products, fair prices and support that actually answers.
        </p>
        <div className="info-hero-actions">
          <Link className="btn btn-primary" to="/products">Start shopping</Link>
          <Link className="btn" to="/contact">Contact us</Link>
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Why shop with ShopKart</h2></div>
        <div className="info-grid">
          {VALUES.map(([icon, title, text]) => (
            <article key={title} className="info-card">
              <span className="info-card-icon"><Icon name={icon} size={22} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section info-contact-band">
        <div>
          <h2>Talk to us</h2>
          <p className="muted">Questions about an order, a product or anything else — we are happy to help.</p>
        </div>
        <div className="info-contact-lines">
          <p><Icon name="mail" size={16} /> Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
          <p><Icon name="phone" size={16} /> Phone: <a href={CONTACT_PHONE_HREF}>{CONTACT_PHONE}</a></p>
          <p><Icon name="location" size={16} /> Bengaluru, India</p>
        </div>
      </section>
    </main>
  );
}

const FAQS = [
  ['How do I track my order?', 'Open My Orders and tap Track / Details. You will see each stage — Order Placed, Confirmed, Shipped, Out for Delivery and Delivered — with live updates.'],
  ['What payment methods can I use?', 'UPI, Credit / Debit Card (both verified with a payment OTP), netbanking and Cash on Delivery.'],
  ['How do returns work?', 'Most items can be returned within 7 days of delivery from My Orders. Refunds go back to your original payment method in 3–5 days.'],
  ['How long does delivery take?', 'Delivery estimates are shown on every product page and confirmed at checkout. Most orders arrive within 2–5 business days.'],
];

export function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const send = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`ShopKart support — ${form.name || 'Customer enquiry'}`);
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name}${form.email ? ` (${form.email})` : ''}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  };
  return (
    <main className="page info-page">
      <section className="info-hero">
        <h1>Contact Us</h1>
        <p className="info-tagline">We usually reply within one business day.</p>
        <p>
          Need help with an order, a payment, a return or anything else on ShopKart?
          Reach us on email or phone, or send a message using the form below.
        </p>
      </section>

      <section className="info-grid info-grid-3">
        <article className="info-card">
          <span className="info-card-icon"><Icon name="mail" size={22} /></span>
          <h3>Email us</h3>
          <p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
          <p className="muted small">For order, payment and account help.</p>
        </article>
        <article className="info-card">
          <span className="info-card-icon"><Icon name="phone" size={22} /></span>
          <h3>Call us</h3>
          <p><a href={CONTACT_PHONE_HREF}>{CONTACT_PHONE}</a></p>
          <p className="muted small">24x7 customer care, every day.</p>
        </article>
        <article className="info-card">
          <span className="info-card-icon"><Icon name="location" size={22} /></span>
          <h3>Visit us</h3>
          <p>ShopKart<br />Bengaluru, India</p>
          <p className="muted small">Delivering across India.</p>
        </article>
      </section>

      <section className="section">
        <div className="section-head"><h2>Send us a message</h2></div>
        <form className="info-form" onSubmit={send}>
          <label>Your name
            <input value={form.name} onChange={set('name')} placeholder="Full name" autoComplete="name" required />
          </label>
          <label>Your email
            <input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" required />
          </label>
          <label className="info-form-wide">Message
            <textarea value={form.message} onChange={set('message')} rows={5}
              placeholder="Tell us how we can help — include your order id if it is about an order." required />
          </label>
          <div className="info-form-wide">
            <button type="submit" className="btn btn-primary">
              <Icon name="mail" size={16} /> Send email
            </button>
            <p className="muted small" style={{ marginTop: 8 }}>
              This opens your email app addressed to {CONTACT_EMAIL}. Prefer to talk?
              Call <a href={CONTACT_PHONE_HREF}>{CONTACT_PHONE}</a>.
            </p>
          </div>
        </form>
      </section>

      <section className="section">
        <div className="section-head"><h2>Frequently asked questions</h2></div>
        {FAQS.map(([q, a]) => (
          <details key={q} className="info-faq"><summary>{q}</summary><p>{a}</p></details>
        ))}
        <p className="muted small" style={{ marginTop: 12 }}>
          Still stuck? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or
          call <a href={CONTACT_PHONE_HREF}>{CONTACT_PHONE}</a> and we will sort it out.
        </p>
      </section>
    </main>
  );
}
