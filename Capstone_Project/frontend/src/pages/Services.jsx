import React, { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { Icon, ProductCard } from '../components/ui.jsx';
import { coupons, discountPct, formatINR } from '../data/catalog.js';
import { MasonryCard } from './Home.jsx';

// ShopKart services hub: Loans (EMI calculator), Travel (destinations),
// Value Deals (coupons + deal products). Own ShopKart branding throughout.
const TABS = [
  { kind: 'loans', label: 'Loans', icon: 'wallet' },
  { kind: 'travel', label: 'Travel', icon: 'plane' },
  { kind: 'value', label: 'Value Deals', icon: 'percent' },
];

function ServiceTabs({ active }) {
  return (
    <nav className="svc-page-tabs" aria-label="ShopKart services">
      {TABS.map((t) => (
        <Link key={t.kind} to={`/services/${t.kind}`}
          className={`svc-page-tab${active === t.kind ? ' on' : ''}`}
          aria-current={active === t.kind ? 'page' : undefined}>
          <Icon name={t.icon} size={17} /> {t.label}
        </Link>
      ))}
    </nav>
  );
}

function Loans() {
  const { toast, user } = useStore();
  const navigate = useNavigate();
  const [amount, setAmount] = useState(50000);
  const [months, setMonths] = useState(12);
  const [rate, setRate] = useState(12); // annual %
  const r = rate / 1200;
  const emi = r > 0
    ? Math.round((amount * r * (1 + r) ** months) / ((1 + r) ** months - 1))
    : Math.round(amount / months);
  const total = emi * months;
  const interest = Math.max(0, total - amount);

  const apply = () => {
    if (!user) {
      toast('Login to check your ShopKart Pay Later limit', 'info');
      navigate('/login');
      return;
    }
    toast(`EMI plan saved: ${formatINR(emi)}/month for ${months} months. Shop with No-Cost EMI at checkout.`);
    navigate('/products?cat=Electronics');
  };

  return (
    <>
      <section className="svc-hero svc-hero-loans">
        <div className="svc-hero-text">
          <span className="svc-hero-tag"><Icon name="wallet" size={14} /> ShopKart Loans</span>
          <h1>Big buys, easy monthly payments</h1>
          <p>No-Cost EMI on electronics, Pay Later for everyday shopping, and instant approval for eligible customers.</p>
          <div className="svc-hero-points">
            <span><Icon name="bolt" size={15} /> Approval in minutes</span>
            <span><Icon name="shield" size={15} /> No hidden charges</span>
            <span><Icon name="checkCircle" size={15} /> Up to {formatINR(200000)} limit</span>
          </div>
        </div>
        <div className="emi-card">
          <h2><Icon name="chart" size={18} /> EMI Calculator</h2>
          <label className="emi-field">
            <span>Loan amount <b>{formatINR(amount)}</b></span>
            <input type="range" min="5000" max="200000" step="1000" value={amount}
              onChange={(e) => setAmount(Number(e.target.value))} aria-label="Loan amount" />
            <span className="emi-scale"><small>{formatINR(5000)}</small><small>{formatINR(200000)}</small></span>
          </label>
          <label className="emi-field">
            <span>Tenure <b>{months} months</b></span>
            <input type="range" min="3" max="36" step="1" value={months}
              onChange={(e) => setMonths(Number(e.target.value))} aria-label="Tenure in months" />
            <span className="emi-scale"><small>3 mo</small><small>36 mo</small></span>
          </label>
          <label className="emi-field">
            <span>Interest rate <b>{rate}% p.a.</b></span>
            <input type="range" min="0" max="24" step="0.5" value={rate}
              onChange={(e) => setRate(Number(e.target.value))} aria-label="Annual interest rate" />
            <span className="emi-scale"><small>0% (No-Cost EMI)</small><small>24%</small></span>
          </label>
          <div className="emi-result">
            <div><small>Monthly EMI</small><b>{formatINR(emi)}</b></div>
            <div><small>Total interest</small><b>{formatINR(interest)}</b></div>
            <div><small>Total payable</small><b>{formatINR(total)}</b></div>
          </div>
          <button type="button" className="btn btn-primary full" onClick={apply}>
            {user ? 'Shop with this EMI plan' : 'Login to check eligibility'}
          </button>
          <p className="muted small emi-note">Indicative calculation. Final rate and limit depend on eligibility at checkout.</p>
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Ways to pay later<span className="sub">Pick what suits your month</span></h2></div>
        <div className="cat-service-grid">
          {[
            ['card', 'No-Cost EMI', 'Phones, TVs & laptops from ₹4583/month*', '/products?cat=Electronics'],
            ['clock', 'Pay Later', 'Shop today, pay next month in one go', '/products'],
            ['wallet', 'ShopKart Wallet', 'Refunds, cashback & saved balance', '/account/payments'],
            ['bank', 'Bank Offers', '10% instant discount on HDFC Bank cards*', '/products?sort=discount'],
          ].map(([icon, title, sub, to]) => (
            <Link key={title} to={to} className="cat-service-tile">
              <span className="cat-service-icon"><Icon name={icon} size={22} /></span>
              <b>{title}</b><small>{sub}</small>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

const DESTINATIONS = [
  { name: 'Goa', sub: 'Beaches, shacks & sunsets', price: 4999, tag: 'Trending', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Palolem_Beach%2C_South_Goa.jpg/960px-Palolem_Beach%2C_South_Goa.jpg' },
  { name: 'Manali', sub: 'Snow peaks & mountain cafes', price: 6499, tag: 'Hill escape', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Snow_Rohtang_Range_Manali_May24_A7CR_00128.jpg/960px-Snow_Rohtang_Range_Manali_May24_A7CR_00128.jpg' },
  { name: 'Jaipur', sub: 'Forts, palaces & bazaars', price: 3999, tag: 'Heritage', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/20191218%2C_Hawa_Mahal_%28The_Palace_of_Winds%29_in_Jaipur%2C_1128_9119.jpg/960px-20191218%2C_Hawa_Mahal_%28The_Palace_of_Winds%29_in_Jaipur%2C_1128_9119.jpg' },
  { name: 'Kerala Backwaters', sub: 'Houseboats & calm lagoons', price: 7999, tag: 'Relax', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Houseboat_on_Alleppey_backwaters_%28Kerala%2C_India_2023%29_%2852703799562%29.jpg/960px-Houseboat_on_Alleppey_backwaters_%28Kerala%2C_India_2023%29_%2852703799562%29.jpg' },
  { name: 'Udaipur', sub: 'Lakes, palaces & old city lanes', price: 5499, tag: 'Romantic', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Lake_Pichola_at_sunset%2C_Udaipur%2C_Rajasthan%2C_India.jpg/960px-Lake_Pichola_at_sunset%2C_Udaipur%2C_Rajasthan%2C_India.jpg' },
  { name: 'Rishikesh', sub: 'River rafting & yoga by the Ganga', price: 3499, tag: 'Adventure', img: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Laxman_Jhula%2C_Rishikesh%2C_Uttarkhand%2C_India.jpg/960px-Laxman_Jhula%2C_Rishikesh%2C_Uttarkhand%2C_India.jpg' },
];

function Travel() {
  const { toast } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('Flights');
  const [trip, setTrip] = useState('One Way');
  const [from, setFrom] = useState('Delhi');
  const [toCity, setToCity] = useState('Goa');
  const [depart, setDepart] = useState(() => new Date(Date.now() + 864e5).toISOString().slice(0, 10));
  const [ret, setRet] = useState('');
  const [travellers, setTravellers] = useState('1 Adult');
  const searchFlights = (e) => {
    e.preventDefault();
    if (!from.trim() || !toCity.trim()) { toast('Enter From and To cities to search flights', 'error'); return; }
    toast(`${mode}: ${from} to ${toCity} (${trip}, ${travellers}) — lowest fares from ${formatINR(3499)}. Gear up for the trip on ShopKart.`);
    setQuery(toCity.trim());
  };
  const [saved, setSaved] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sk_travel_wishlist') || '[]'); } catch { return []; }
  });
  const shown = DESTINATIONS.filter((d) => d.name.toLowerCase().includes(query.trim().toLowerCase()));

  const toggleSave = (name) => {
    const next = saved.includes(name) ? saved.filter((n) => n !== name) : [...saved, name];
    setSaved(next);
    try { localStorage.setItem('sk_travel_wishlist', JSON.stringify(next)); } catch { /* ignore */ }
    toast(saved.includes(name) ? `${name} removed from your travel wishlist` : `${name} saved to your travel wishlist`, 'info');
  };
  const plan = (d) => {
    toast(`${d.name} trips from ${formatINR(d.price)} — pack your bags with travel picks on ShopKart`);
    navigate('/products?cat=Fashion');
  };

  return (
    <>
      <section className="fare-banner">
        <span className="fare-badge">5X<small>REFUND</small></span>
        <div><h1>Get lowest fares or 5X Refund*</h1><p>Flights, hotels and buses with easy payments and 24x7 support.</p></div>
        <Icon name="plane" size={44} className="fare-plane" />
      </section>
      <form className="flight-card" onSubmit={searchFlights} aria-label="Search flights">
        <div className="flight-tabs" role="tablist" aria-label="Travel type">
          {[['Flights','plane'],['Hotels','home'],['Buses','truck']].map(([m,ic]) => (
            <button key={m} type="button" role="tab" aria-selected={mode===m}
              className={mode===m?'on':''} onClick={() => setMode(m)}><Icon name={ic} size={15} /> {m}</button>
          ))}
        </div>
        <div className="flight-trip">
          {['One Way','Round Trip'].map((t) => (
            <label key={t}><input type="radio" name="trip" checked={trip===t} onChange={() => setTrip(t)} /> {t}</label>
          ))}
        </div>
        <div className="flight-fields">
          <label>From<input value={from} onChange={(e)=>setFrom(e.target.value)} placeholder="City or airport" /></label>
          <label>To<input value={toCity} onChange={(e)=>setToCity(e.target.value)} placeholder="City or airport" /></label>
          <label>Departure<input type="date" value={depart} onChange={(e)=>setDepart(e.target.value)} /></label>
          <label>Return<input type="date" value={ret} disabled={trip==='One Way'} onChange={(e)=>setRet(e.target.value)} placeholder="Add return" /></label>
          <label>Travellers &amp; Class
            <select value={travellers} onChange={(e)=>setTravellers(e.target.value)}>
              <option>1 Adult</option><option>2 Adults</option><option>2 Adults, 1 Child</option><option>4 Adults</option>
            </select></label>
        </div>
        <div className="flight-foot">
          <span className="flight-fares">
            <label><input type="checkbox" /> Save additional 10% if you are travelling for work</label>
            <span>Student · Senior Citizen · Armed Forces fares available</span>
          </span>
          <button type="submit" className="flight-search-btn">Search {mode.toLowerCase()}</button>
        </div>
        <label className="flight-dest">Search destinations
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Goa, Manali, Jaipur…" aria-label="Search destinations" />
        </label>
      </form>
      <div className="travel-offer-tiles">
        {[['wallet','Easy payments'],['card','Easy EMI options'],['phone','24/7 customer support'],['star','Extra discount with ShopKart Coins'],['percent','Lowest fare promise']].map(([ic,t]) => (
          <div key={t} className="travel-offer-tile"><Icon name={ic} size={26} /><span>{t}</span></div>
        ))}
      </div>
      <div className="travel-support">
        <span><b>Need support? Reach out to us</b><small>Call us: +91 9142552982 · Email us: abhishek842634@gmail.com</small></span>
        <a className="btn" href="tel:+919142552982"><Icon name="phone" size={15} /> Call Expert</a>
      </div>

      <section className="section">
        <div className="section-head">
          <h2>{query ? `Destinations matching “${query}”` : 'Popular destinations'}
            <span className="sub">Starting prices per person, taxes included</span></h2>
        </div>
        {shown.length === 0 ? (
          <p className="muted">No destinations match “{query}” yet. Try Goa, Manali or Jaipur.</p>
        ) : (
          <div className="travel-grid">
            {shown.map((d) => (
              <article key={d.name} className="travel-card">
                <span className="travel-img">
                  <img src={d.img} alt={d.name} loading="lazy"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                  <span className="travel-tag">{d.tag}</span>
                  <button type="button" className={`travel-save${saved.includes(d.name) ? ' on' : ''}`}
                    aria-label={saved.includes(d.name) ? `Remove ${d.name} from travel wishlist` : `Save ${d.name} to travel wishlist`}
                    onClick={() => toggleSave(d.name)}>
                    <Icon name="heart" size={17} filled={saved.includes(d.name)} />
                  </button>
                </span>
                <span className="travel-body">
                  <b>{d.name}</b>
                  <small>{d.sub}</small>
                  <span className="travel-price">From {formatINR(d.price)} <small>per person</small></span>
                  <button type="button" className="btn btn-primary btn-small" onClick={() => plan(d)}>
                    Plan this trip
                  </button>
                </span>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <div className="section-head"><h2>Travel essentials<span className="sub">Gear up before you go</span></h2></div>
        <div className="cat-service-grid">
          {[
            ['shirt', 'Trip Fashion', 'Shoes, tees & jackets', '/products?cat=Fashion'],
            ['smartphone', 'Travel Tech', 'Earbuds, speakers & watches', '/products?cat=Electronics'],
            ['activity', 'Outdoor Gear', 'Mats, dumbbells & more', '/products?cat=Sports'],
            ['book', 'Holiday Reads', 'Bestsellers for the journey', '/products?cat=Books'],
          ].map(([icon, title, sub, to]) => (
            <Link key={title} to={to} className="cat-service-tile">
              <span className="cat-service-icon"><Icon name={icon} size={22} /></span>
              <b>{title}</b><small>{sub}</small>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

function ValueDeals() {
  const { products, toast } = useStore();
  const [copied, setCopied] = useState('');
  const deals = useMemo(
    () => [...products].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 12), [products]);
  const under999 = useMemo(
    () => products.filter((p) => p.price <= 999).sort((a, b) => a.price - b.price).slice(0, 8), [products]);

  const copy = async (code) => {
    try { await navigator.clipboard.writeText(code); } catch {
      const ta = document.createElement('textarea');
      ta.value = code; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch { /* clipboard unavailable */ }
      ta.remove();
    }
    setCopied(code);
    toast(`Coupon ${code} copied — apply it in your cart`);
    setTimeout(() => setCopied((c) => (c === code ? '' : c)), 2200);
  };

  return (
    <>
      <section className="svc-hero svc-hero-value">
        <div className="svc-hero-text">
          <span className="svc-hero-tag"><Icon name="percent" size={14} /> Value Deals</span>
          <h1>More value in every cart</h1>
          <p>Coupons, bank offers and the biggest discounts on ShopKart — refreshed every day.</p>
          <div className="svc-hero-points">
            <span><Icon name="tag" size={15} /> Up to 20% off with coupons</span>
            <span><Icon name="bank" size={15} /> Extra 10% with bank offers*</span>
            <span><Icon name="truck" size={15} /> Free delivery above {formatINR(499)}</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Coupons for you<span className="sub">Copy a code and apply it in your cart</span></h2></div>
        <div className="coupon-cards">
          {Object.entries(coupons).map(([code, c]) => (
            <div key={code} className="coupon-card">
              <Icon name="tag" size={22} />
              <div className="coupon-code">{code}</div>
              <p>{c.label}</p>
              <button type="button" className={`btn btn-small ${copied === code ? 'btn-copied' : 'btn-primary'}`}
                onClick={() => copy(code)}>
                <Icon name={copied === code ? 'check' : 'copy'} size={14} />
                {copied === code ? 'Copied' : 'Copy Code'}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="section feed-section">
        <div className="section-head">
          <h2>Biggest discounts today<span className="sub">Sorted by savings, highest first</span></h2>
          <Link className="btn btn-viewall" to="/products?sort=discount">View All</Link>
        </div>
        <div className="masonry">
          {deals.map((p, i) => <MasonryCard key={p.id} p={p} index={i} />)}
        </div>
      </section>

      {under999.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>Value picks under {formatINR(999)}<span className="sub">Everyday essentials at honest prices</span></h2>
            <Link className="btn btn-viewall" to="/products?sort=price-low">View All</Link>
          </div>
          <div className="grid">
            {under999.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </section>
      )}
    </>
  );
}

export default function Services() {
  const { kind } = useParams();
  if (!TABS.some((t) => t.kind === kind)) return <Navigate to="/services/value" replace />;
  return (
    <main className="page svc-page">
      <ServiceTabs active={kind} />
      {kind === 'loans' && <Loans />}
      {kind === 'travel' && <Travel />}
      {kind === 'value' && <ValueDeals />}
    </main>
  );
}
