// src/components/Hero.js
export default function Hero() {
  return (
    <section className="hero-section">
      <div className="hero-grid">
        {/* Left column — content */}
        {/* Left column — content */}
        <div className="hero-content">
          <span className="hero-badge"><span className="dot" />Active Cloud Infrastructure</span>

          <h1 className="hero-title">
            Scalable. Secure. <span className="highlight">Instant.</span>
          </h1>

          <p className="hero-subtitle">
            Premium VPS and cloud hosting solutions, provisioned instantly. Build with
            confidence — enterprise-grade infrastructure designed for ultimate performance and reliability.
          </p>

          <div className="hero-cta">
            <button
              className="btn-primary"
              onClick={() => document.getElementById('inventory')?.scrollIntoView({ behavior: 'smooth' })}
            >
              View Hosting Plans
            </button>
            <button className="btn-outline" onClick={() => console.log('open chat')}>
              Chat with an Expert
            </button>
          </div>

          <div className="hero-points">
            <span>✔ Instant Deployment</span>
            <span>✔ Enterprise Security</span>
            <span>✔ 24/7 Support</span>
          </div>
        </div>

        {/* Right column — visual image */}
        <div className="hero-visual">
          <div className="glow-orb orb-1" />
          <div className="glow-orb orb-2" />

          <div className="hero-image-wrapper">
            <img 
              src="/hero.jpeg" 
              alt="Store Preview" 
            />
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

        .hero-cta { display: flex; gap: 14px; flex-wrap: wrap; }
        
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
          padding-top: 32px; /* Desktop Top Padding */
        }

        /* ---------- Right column — visual ---------- */
        .hero-visual {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
        }

        .glow-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(50px);
          opacity: 0.35;
        }
        .orb-1 { width: 220px; height: 220px; background: #36baad; top: 10%; left: 5%; }
        .orb-2 { width: 180px; height: 180px; background: #0f172a; bottom: 5%; right: 10%; }

        .hero-image-wrapper {
          position: relative;
          z-index: 2;
          background: rgba(15, 23, 42, 0.4);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 12px;
          border-radius: 12px;
          width: 100%;
        }

        .hero-image-wrapper img {
          width: 100%;
          height: auto;
          display: block;
          border-radius: 6px;
          object-fit: cover;
        }

        @keyframes pulse { 0% { opacity:1; } 50% { opacity:0.4; } 100% { opacity:1; } }

        /* ---------- Responsive ---------- */
        @media (max-width: 900px) {
          .hero-grid { grid-template-columns: 1fr; text-align: center; gap: 40px; }
          .hero-content { max-width: 100%; margin: 0 auto; }
          .hero-badge, .hero-cta, .hero-points { justify-content: center; }
          .hero-points { padding-top: 24px; } /* Tablet Top Padding */
        }
        @media (max-width: 480px) {
          .hero-section { padding: 48px 20px; }
          .hero-title { font-size: 32px; }
          .hero-subtitle { font-size: 14px; }
          .hero-points { padding-top: 16px; } /* Mobile Top Padding */
        }
      `}</style>
    </section>
  )
}