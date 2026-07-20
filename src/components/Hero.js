// src/components/Hero.js
export default function Hero() {
  return (
    <section className="hero-section">
      <div className="hero-grid">
        {/* Left column — content */}
        <div className="hero-content">
          <span className="hero-badge"><span className="dot" />Live &amp; Verified Inventory</span>

          <h1 className="hero-title">
            Secure. Verified. <span className="highlight">Instant.</span>
          </h1>

          <p className="hero-subtitle">
            Exclusive digital credentials, provisioned precisely once. Buy with
            confidence — every account manually checked before it's listed.
          </p>

          <div className="hero-cta">
            <button
              className="btn-primary"
              onClick={() => document.getElementById('inventory')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Browse Inventory
            </button>
            <button className="btn-outline" onClick={() => console.log('open chat')}>
              Chat for Best Price
            </button>
          </div>

          <div className="hero-points">
            <span>✔ Instant Delivery</span>
            <span>✔ Secure Checkout</span>
            <span>✔ 24/7 Support</span>
          </div>
        </div>

        {/* Right column — visual mockup */}
        <div className="hero-visual">
          <div className="glow-orb orb-1" />
          <div className="glow-orb orb-2" />

          <div className="mock-card mock-card-back" />
          <div className="mock-card mock-card-front">
            <div className="mock-row">
              <span className="mock-chip">AVAILABLE</span>
              <span className="mock-price">₹499</span>
            </div>
            <div className="mock-title-line" />
            <div className="mock-sub-line" />
            <div className="mock-divider" />
            <div className="mock-meta">
              <div className="mock-meta-item">
                <span className="mock-meta-label">Type</span>
                <span className="mock-meta-value">Premium Assets</span>
              </div>
              <div className="mock-meta-item">
                <span className="mock-meta-label">Status</span>
                <span className="mock-meta-value ok">Verified</span>
              </div>
            </div>
            <div className="mock-btn">Buy Now</div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .hero-section {
          position: relative;
          padding: 72px 32px;
          margin-bottom: 8px;
          overflow: hidden;
        }

        .hero-grid {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          align-items: center;
          gap: 48px;
          max-width: 1200px;
          margin: 0 auto;
        }

        /* ---------- Left column ---------- */
        .hero-content { max-width: 560px; }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          font-weight: 800;
          color: #7ee8de;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          background: rgba(54,186,173,0.12);
          border: 1px solid rgba(54,186,173,0.3);
          padding: 6px 14px;
          border-radius: 999px;
          margin-bottom: 20px;
        }
        .hero-badge .dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #36baad;
          animation: pulse 2s infinite;
        }

        .hero-title {
          font-size: 46px;
          font-weight: 900;
          color: #fff;
          line-height: 1.1;
          margin: 0 0 18px;
          letter-spacing: -0.02em;
        }
        .highlight {
          background: linear-gradient(90deg, #36baad, #7ee8de);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .hero-subtitle {
          font-size: 16px;
          color: #94a3b8;
          margin: 0 0 32px;
          line-height: 1.6;
          font-weight: 500;
        }

        .hero-cta { display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 24px; }
        .btn-primary {
          background: #36baad;
          color: #06201d;
          border: none;
          padding: 14px 28px;
          border-radius: 8px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(54,186,173,0.4); }
        .btn-outline {
          background: transparent;
          color: #fff;
          border: 1px solid rgba(255,255,255,0.25);
          padding: 14px 28px;
          border-radius: 8px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          transition: border-color 0.15s ease, background 0.15s ease;
        }
        .btn-outline:hover { border-color: #36baad; background: rgba(255,255,255,0.05); }

        .hero-points {
          display: flex;
          gap: 20px;
          flex-wrap: wrap;
          font-size: 12px;
          font-weight: 600;
          color: #94a3b8;
        }

        /* ---------- Right column — visual ---------- */
        .hero-visual {
          position: relative;
          height: 380px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .glow-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(50px);
          opacity: 0.35;
        }
        .orb-1 { width: 220px; height: 220px; background: #36baad; top: 10%; left: 5%; }
        .orb-2 { width: 180px; height: 180px; background: #0f172a; bottom: 5%; right: 10%; }

        .mock-card {
          position: absolute;
          width: 300px;
          border-radius: 16px;
        }
        .mock-card-back {
          height: 320px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          transform: rotate(8deg) translateY(10px);
        }
        .mock-card-front {
          background: rgba(15,23,42,0.6);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.12);
          box-shadow: 0 20px 50px rgba(0,0,0,0.4);
          padding: 24px;
          transform: rotate(-4deg);
          transition: transform 0.3s ease;
        }
        .hero-visual:hover .mock-card-front { transform: rotate(0deg) translateY(-6px); }

        .mock-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
        .mock-chip {
          font-size: 10px; font-weight: 800;
          color: #7ee8de;
          background: rgba(54,186,173,0.15);
          padding: 4px 10px;
          border-radius: 999px;
          letter-spacing: 0.04em;
        }
        .mock-price { font-size: 18px; font-weight: 900; color: #fff; }

        .mock-title-line { width: 80%; height: 12px; border-radius: 4px; background: rgba(255,255,255,0.25); margin-bottom: 10px; }
        .mock-sub-line { width: 55%; height: 8px; border-radius: 4px; background: rgba(255,255,255,0.12); margin-bottom: 20px; }
        .mock-divider { height: 1px; background: rgba(255,255,255,0.1); margin-bottom: 16px; }

        .mock-meta { display: flex; justify-content: space-between; margin-bottom: 24px; }
        .mock-meta-item { display: flex; flex-direction: column; gap: 4px; }
        .mock-meta-label { font-size: 10px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
        .mock-meta-value { font-size: 12px; font-weight: 700; color: #e2e8f0; }
        .mock-meta-value.ok { color: #36baad; }

        .mock-btn {
          background: #36baad;
          color: #06201d;
          text-align: center;
          font-size: 13px;
          font-weight: 800;
          padding: 10px;
          border-radius: 8px;
        }

        @keyframes pulse { 0% { opacity:1; } 50% { opacity:0.4; } 100% { opacity:1; } }

        /* ---------- Responsive ---------- */
        @media (max-width: 900px) {
          .hero-grid { grid-template-columns: 1fr; text-align: center; gap: 40px; }
          .hero-content { max-width: 100%; margin: 0 auto; }
          .hero-badge, .hero-cta, .hero-points { justify-content: center; }
          .hero-visual { height: 300px; }
        }
        @media (max-width: 480px) {
          .hero-section { padding: 48px 20px; }
          .hero-title { font-size: 32px; }
          .hero-subtitle { font-size: 14px; }
          .mock-card { width: 240px; }
        }
      `}</style>
    </section>
  )
}