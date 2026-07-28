// src/pages/index.js
import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import Hero from '../components/Hero'
import CredentialCard from '../components/CredentialCard'
import CheckoutModal from '../components/CheckoutModal'
import { supabase } from '../lib/supabase'

const DUMMY_CREDENTIALS = [
  { id: 'dummy-1234-abcd', title: 'NVMe VPS - 4 Core / 8GB RAM', price: 499, status: 'available', categories: { name: 'Cloud VPS', slug: 'cloud-vps' } },
  { id: 'dummy-5678-efgh', title: 'Dedicated Node - 8 Core / 32GB RAM', price: 1499, status: 'available', categories: { name: 'Dedicated Servers', slug: 'dedicated-servers' } },
  { id: 'dummy-9012-ijkl', title: 'Object Storage 1TB', price: 999, status: 'sold', categories: { name: 'Storage Solutions', slug: 'storage-solutions' } }
];

const FEATURES = [
  { tag: 'Best Value', title: 'Affordable Pricing', desc: 'Enterprise-grade cloud infrastructure at prices up to 40% lower than traditional providers.' },
  { tag: 'Reliable', title: '99.9% Uptime', desc: 'High-availability nodes tested and monitored 24/7 so you can deploy with confidence.' },
  { tag: 'Protected', title: 'Secure Delivery', desc: 'Encrypted root access and instant provisioning after payment confirmation.' },
  { tag: 'Instant', title: 'Fast Deployment', desc: 'Get your servers and instances spun up and ready within minutes of purchase.' },
  { tag: 'Managed', title: 'Human Support', desc: 'Real cloud engineers handle your support tickets and node issues — not bots.' },
  { tag: 'Flexible', title: 'Easy Scaling', desc: 'Upgrade or replace your server resources fast with our streamlined management panel.' },
];

const STATS = [
  { value: '5000+', label: 'Active Deployments' },
  { value: '99.9%', label: 'Uptime Guarantee' },
  { value: '24/7', label: 'Tech Support' },
  { value: '40%', label: 'Lower Costs' },
];

export default function Home() {
  const [credentials, setCredentials] = useState([])
  const [loading, setLoading] = useState(true)
  const [checkoutItem, setCheckoutItem] = useState(null) // <-- ADD THIS

  useEffect(() => {
    fetchCredentials()
  }, [])

  async function fetchCredentials() {
    try {
      const { data, error } = await supabase
        .from('credentials')
        .select('id, title, price, status, created_at, categories(name, slug)')
        .order('status', { ascending: true })
        .order('created_at', { ascending: false })
        .limit(100) // Fetch a larger batch so we can group them effectively

      if (error) throw error
      setCredentials(data || [])
    } catch (error) {
      console.error('Error fetching credentials:', error.message)
    } finally {
      setLoading(false)
    }
  }

  // REPLACE your existing handleBuy with this:
  const handleBuy = async (item) => {
    try {
      const res = await fetch('/api/user/profile')
      if (!res.ok) {
        alert('Please login to purchase credentials.')
        window.location.href = '/login?returnUrl=/'
        return
      }
      
      const { user, walletBalance } = await res.json()
      setCheckoutItem({ ...item, user, walletBalance })
      
    } catch (err) {
      console.error('Auth check failed', err)
      window.location.href = '/login'
    }
  }

  // ADD this new function right below handleBuy:
  const handleCheckoutSuccess = (message) => {
    alert(message)
    setCheckoutItem(null)
    fetchCredentials() // Refresh inventory to show as sold
  }

  const scrollToInventory = () => {
    document.getElementById('inventory')?.scrollIntoView({ behavior: 'smooth' })
  }

  const displayData = credentials.length > 0 ? credentials : DUMMY_CREDENTIALS;

  // 1. Group credentials by Title to show 1 Card per Asset Group
  const groupedData = displayData.reduce((acc, item) => {
    const key = item.title
    if (!acc[key]) {
      acc[key] = { items: [], availableList: [], availableCount: 0, soldCount: 0 }
    }
    acc[key].items.push(item)
    
    if (item.status === 'available') {
      acc[key].availableList.push(item) // <-- Keep track of the specific available items
      acc[key].availableCount += 1
    } else {
      acc[key].soldCount += 1
    }
    
    return acc
  }, {})

  // 2. Format for CredentialCard (binds to the first available internal ID for checkout)
  const enrichedGroups = Object.values(groupedData).map(group => {
    const purchasableItem = group.items.find(i => i.status === 'available') || group.items[0]
    return {
      ...purchasableItem, 
      availableList: group.availableList, 
      availableCount: group.availableCount, // <-- FIX: Placed at the root level
      soldCount: group.soldCount,           // <-- FIX: Placed at the root level
      status: group.availableCount > 0 ? 'available' : 'sold',
      categories: {
        ...purchasableItem.categories
      }
    }
  })

  return (
    <Layout>
      <div className="page-bg">
        <Hero />

        {/* Inventory */}
        <section id="inventory" className="section">
          <div className="store-header">
            <h2>Available Inventory</h2>
            <div className="store-meta">Live Updates</div>
          </div>

          {loading ? (
            <div className="loading-grid">
              {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="skel-card" />)}
            </div>
          ) : (
            <>
              <div className="credential-grid">
                {enrichedGroups.slice(0, 6).map(groupItem => (
                  <CredentialCard key={groupItem.id} item={groupItem} onBuy={handleBuy} />
                ))}
              </div>
              <div className="view-more-container">
                <button className="btn-outline" onClick={() => window.location.href = '/storefront'}>
                  Browse More Plans
                </button>
              </div>
            </>
          )}
        </section>

        {/* Trust badges strip */}
        <div className="trust-strip">
          <div className="trust-item"><span className="dot" />Dedicated Resources</div>
          <div className="trust-item"><span className="dot" />Instant Deployment</div>
          <div className="trust-item"><span className="dot" />DDoS Protection</div>
          <div className="trust-item"><span className="dot" />4.9/5 Rating</div>
        </div>

        {/* Feature grid */}
        <section className="section">
          <div className="section-head">
            <span className="eyebrow">Why Choose Us</span>
            <h2>Premium Infrastructure, <span className="accent">Fair Prices</span></h2>
            <p>High-performance servers and cloud environments without the enterprise markup — managed by a team that actually responds.</p>
          </div>
          <div className="feature-grid">
            {FEATURES.map((f, i) => (
              <div className="feature-card" key={i}>
                <span className="feature-tag">{f.tag}</span>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Stats bar */}
        <section className="stats-bar">
          {STATS.map((s, i) => (
            <div className="stat" key={i}>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </section>

        

        {/* CTA */}
        <section className="cta-section">
          <div className="cta-inner">
            <span className="eyebrow light">Get Started</span>
            <h2>Ready to Deploy Your <span className="accent">Cloud Server?</span></h2>
            <p>Join thousands of developers who chose high-performance infrastructure without the markup.</p>
            <div className="cta-buttons">
              <button className="btn-primary" onClick={scrollToInventory}>Browse Plans</button>
              <button className="btn-outline" onClick={() => console.log('open chat')}>Chat for Custom Specs</button>
            </div>
            <div className="cta-included">
              <span>✔ Instant Deployment</span>
              <span>✔ Secure Payment</span>
              <span>✔ No Hidden Costs</span>
            </div>
          </div>
        </section>
      </div>

      {/* ADD THIS BLOCK RIGHT BEFORE <style jsx> */}
      {checkoutItem && (
        <CheckoutModal 
          item={checkoutItem}
          user={checkoutItem.user}
          walletBalance={checkoutItem.walletBalance}
          onClose={() => setCheckoutItem(null)}
          onSuccess={handleCheckoutSuccess}
        />
      )}

      <style jsx>{`
        
          :global(:root) {
          --navy: #0f172a;
          --teal: #36baad;
        }

        /* Add this to prevent 100vw from causing horizontal scrolling */
        :global(body) {
          overflow-x: hidden;
        }

        /* ---------- Whole-page animated dark gradient, full-bleed ---------- */
        .page-bg {
          position: relative;
          width: 100vw;
          margin-left: calc(50% - 50vw);
          margin-right: calc(50% - 50vw);
          background: linear-gradient(
            120deg,
            #060a13,
            #0f172a,
            #0c2b2a,
            #0f172a,
            #061815,
            #0f172a
          );
          background-size: 400% 400%;
          animation: gradientShift 22s ease infinite;
          color: #e2e8f0;
        }

        /* soft teal glow overlay for depth, no green */
        .page-bg::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(circle at 15% 10%, rgba(54,186,173,0.14), transparent 45%),
            radial-gradient(circle at 85% 30%, rgba(54,186,173,0.10), transparent 40%),
            radial-gradient(circle at 50% 90%, rgba(54,186,173,0.12), transparent 50%);
          pointer-events: none;
        }

        .page-bg > :global(*) {
          position: relative;
          z-index: 1;
        }

        /* ---------- Trust strip ---------- */
        .trust-strip {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 32px;
          padding: 18px 16px;
          margin: 0;
          border-top: 1px solid rgba(255,255,255,0.08);
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .trust-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 700;
          color: #e2e8f0;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: var(--teal);
          box-shadow: 0 0 0 4px rgba(54,186,173,0.2);
        }

        .section { padding: 56px 24px; max-width: 1200px; margin: 0 auto; }
        .section-head { text-align: center; max-width: 640px; margin: 0 auto 40px; }
        .eyebrow {
          display: inline-block;
          font-size: 11px; font-weight: 800;
          color: var(--teal);
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-bottom: 10px;
        }
        .eyebrow.light { color: #7ee8de; }
        .section-head h2 { font-size: 28px; font-weight: 800; color: #fff; margin: 0 0 12px; }
        .section-head p { font-size: 14px; color: #94a3b8; line-height: 1.6; }
        .accent { color: var(--teal); }

        .feature-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 20px;
        }
        .feature-card {
          background: rgba(255,255,255,0.04);
          backdrop-filter: blur(6px);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          padding: 24px;
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .feature-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(0,0,0,0.35);
          border-color: var(--teal);
        }
        .feature-tag {
          display: inline-block;
          font-size: 10px; font-weight: 800;
          color: var(--teal);
          background: rgba(54,186,173,0.15);
          padding: 4px 10px;
          border-radius: 999px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          margin-bottom: 12px;
        }
        .feature-card h3 { font-size: 16px; font-weight: 800; color: #fff; margin: 0 0 8px; }
        .feature-card p { font-size: 13px; color: #94a3b8; line-height: 1.6; margin: 0; }

        /* ---------- Stats bar ---------- */
        .stats-bar {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
          gap: 24px;
          padding: 36px 24px;
          margin: 0 auto;
          max-width: 1200px;
          text-align: center;
          border-top: 1px solid rgba(255,255,255,0.08);
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .stat-value { font-size: 30px; font-weight: 900; color: var(--teal); }
        .stat-label { font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.06em; margin-top: 4px; }

        /* ---------- Inventory ---------- */
        .store-header { display:flex; align-items:center; justify-content:space-between; border-bottom:2px solid rgba(255,255,255,0.15); padding-bottom:12px; margin-bottom:24px; }
        .store-header h2 { font-size:16px; font-weight:800; color:#fff; margin:0; text-transform:uppercase; letter-spacing:0.05em; }
        .store-meta { font-size:10px; font-weight:700; color:var(--teal); text-transform:uppercase; display:flex; align-items:center; gap:6px; }
        .store-meta::before { content:''; display:block; width:6px; height:6px; background:var(--teal); border-radius:50%; animation:pulse 2s infinite; }

        .credential-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:24px; }
        .loading-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:24px; }
        .skel-card { height:180px; background:rgba(255,255,255,0.06); border-radius:8px; animation:shimmer 1.5s ease-in-out infinite; }
        
        .view-more-container { display: flex; justify-content: center; margin-top: 36px; }

        /* ---------- CTA ---------- */
        .cta-section {
          padding: 64px 24px;
          text-align: center;
          border-top: 1px solid rgba(255,255,255,0.08);
        }
        .cta-inner h2 { font-size: 28px; font-weight: 800; color: #fff; margin: 0 0 12px; }
        .cta-inner > p { color: #94a3b8; font-size: 14px; margin-bottom: 28px; }
        .cta-buttons { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin-bottom: 24px; }
        .btn-primary {
          background: var(--teal);
          color: #06201d;
          border: none;
          padding: 13px 28px;
          border-radius: 8px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 18px rgba(54,186,173,0.4); }
        .btn-outline {
          background: transparent;
          color: #fff;
          border: 1px solid rgba(255,255,255,0.25);
          padding: 13px 28px;
          border-radius: 8px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          transition: border-color 0.15s ease, background 0.15s ease;
        }
        .btn-outline:hover { border-color: var(--teal); background: rgba(255,255,255,0.05); }
        .cta-included { display: flex; gap: 20px; justify-content: center; flex-wrap: wrap; font-size: 12px; color: #94a3b8; }

        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes pulse { 0% { opacity:1; } 50% { opacity:0.5; } 100% { opacity:1; } }
        @keyframes shimmer { 0%,100%{opacity:1}50%{opacity:0.6} }

        @media (max-width: 640px) {
          .section-head h2, .cta-inner h2 { font-size: 22px; }
        }
      `}</style>
    </Layout>
  )
}