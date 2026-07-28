// src/components/Footer.js
import Link from 'next/link'
import { Mail, Shield, CheckCircle } from 'lucide-react'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="footer-root">
      <div className="footer-grid">
        
        <div className="footer-brand-col">
          <Link href="/" className="footer-logo">
            <span className="brand-dot"></span>
            LeosNow
          </Link>
          <p className="footer-desc">
            The marketplace for verified, single-issue digital credentials and service accounts. Built for precision and security.
          </p>
          <div className="footer-badges">
            <div className="badge"><Shield size={12}/> Secure</div>
            <div className="badge"><CheckCircle size={12}/> Verified</div>
          </div>
        </div>

        {/* --- NEW 4-COLUMN LINKS GRID --- */}
        <div className="footer-links-grid">
          <div className="footer-links-col">
            <h4 className="footer-heading">VPS Company</h4>
            <Link href="#">OceanVPS</Link>
            <Link href="#">Hostycare</Link>
            <Link href="#">Rackbank</Link>
            <Link href="#">STG</Link>
          </div>

          <div className="footer-links-col">
            <h4 className="footer-heading">Software Company</h4>
            <Link href="#">Nexus</Link>
            <Link href="#">Redmirchi</Link>
            <Link href="#">Winzip</Link>
            <Link href="#">Tez</Link>
          </div>

          <div className="footer-links-col">
            <h4 className="footer-heading">Top Selling Agent</h4>
            <Link href="#">Ramadmin</Link>
            <Link href="#">Timemax</Link>
            <Link href="#">Hajmola</Link>
            <Link href="#">Tiger</Link>
          </div>

          <div className="footer-links-col">
            <h4 className="footer-heading">Legal</h4>
            <Link href="/terms">Terms of Service</Link>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/refund">Refund Policy</Link>
          </div>
        </div>
        {/* -------------------------------- */}

        <div className="footer-contact-col">
          <h4 className="footer-heading">Support</h4>
          <p className="contact-text">Dedicated client support is available 24/7 for account-related inquiries.</p>
          <a href="mailto:leosnowawscode@leosnow.shop" className="contact-btn">
            <Mail size={14} /> Contact Desk
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="fb-content">
          <p>&copy; {currentYear}, LeosNow. All rights reserved.</p>
          <p className="sys-status">
            <span className="status-dot"></span> Develop by Salman (Nexus)
          </p>
        </div>
      </div>

      <style jsx>{`
        /* MAIN FOOTER (Ultra-Dark Green) */
        .footer-root { 
          background: #040e0c; 
          border-top: 1px solid rgba(54, 186, 173, 0.15); 
          padding-top: 64px; 
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; 
        }
        
        .footer-grid { 
          max-width: 1200px; 
          margin: 0 auto; 
          padding: 0 24px 64px; 
          display: grid; 
          grid-template-columns: 1.5fr 3.5fr 1.2fr; /* Adjusted for the new wider links section */
          gap: 48px; 
        }

        /* --- INNER LINKS GRID --- */
        .footer-links-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
        }
        
        /* BRAND COLUMN */
        :global(.footer-logo) { 
          display: flex; 
          align-items: center; 
          gap: 8px; 
          font-size: 18px; 
          font-weight: 900; 
          color: #fff; 
          margin-bottom: 16px; 
          text-decoration: none; 
          transition: opacity 0.2s ease;
        }
        :global(.footer-logo:hover) { opacity: 0.8; }
        
        .brand-dot { 
          width: 8px; 
          height: 8px; 
          background: #36baad; 
          border-radius: 50%; 
          box-shadow: 0 0 8px rgba(54, 186, 173, 0.5);
        }
        
        .footer-desc { 
          font-size: 13px; 
          color: #94a3b8; 
          line-height: 1.6; 
          margin-bottom: 24px; 
          max-width: 320px; 
        }
        
        .footer-badges { display: flex; gap: 12px; }
        
        .badge { 
          display: flex; 
          align-items: center; 
          gap: 6px; 
          font-size: 10px; 
          font-weight: 800; 
          text-transform: uppercase; 
          letter-spacing: 0.05em; 
          color: #36baad; 
          background: rgba(54, 186, 173, 0.1); 
          border: 1px solid rgba(54, 186, 173, 0.15);
          padding: 6px 12px; 
          border-radius: 6px; 
        }
        
        /* LINKS COLUMNS */
        .footer-heading { 
          font-size: 12px; 
          font-weight: 800; 
          color: #e2e8f0; 
          text-transform: uppercase; 
          letter-spacing: 0.05em; 
          margin: 0 0 20px; 
        }
        
        .footer-links-col { display: flex; flex-direction: column; gap: 12px; }
        
        .footer-links-col :global(a) { 
          font-size: 13px; 
          font-weight: 500; 
          color: #94a3b8; 
          transition: all 0.2s ease; 
          text-decoration: none; 
          display: inline-block;
          width: fit-content;
        }
        .footer-links-col :global(a:hover) { 
          color: #36baad; 
          transform: translateX(2px);
        }
        
        /* CONTACT COLUMN */
        .contact-text { 
          font-size: 13px; 
          color: #94a3b8; 
          line-height: 1.5; 
          margin-bottom: 20px; 
        }
        
        .contact-btn { 
          display: inline-flex; 
          align-items: center; 
          gap: 8px; 
          font-size: 12px; 
          font-weight: 700; 
          color: #06201d; 
          background: #36baad; 
          padding: 10px 16px; 
          border-radius: 6px; 
          transition: all 0.2s ease; 
          text-decoration: none;
          width: fit-content; 
        }
        .contact-btn:hover { 
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(54, 186, 173, 0.3); 
        }

        /* BOTTOM BAR */
        .footer-bottom { 
          border-top: 1px solid rgba(54, 186, 173, 0.1); 
          background: #020807; 
          padding: 24px; 
        }
        
        .fb-content { 
          max-width: 1200px; 
          margin: 0 auto; 
          display: flex; 
          align-items: center; 
          justify-content: space-between; 
          flex-wrap: wrap; 
          gap: 16px; 
          font-size: 12px; 
          font-weight: 600; 
          color: #64748b; 
        }
        
        .sys-status { 
          display: flex; 
          align-items: center; 
          gap: 8px; 
          color: #36baad; 
        }
        
        .status-dot { 
          width: 6px; 
          height: 6px; 
          background: #36baad; 
          border-radius: 50%; 
          box-shadow: 0 0 8px rgba(54, 186, 173, 0.6);
          animation: pulse 2s infinite; 
        }

        @keyframes pulse { 
          0% { opacity: 1; } 
          50% { opacity: 0.4; } 
          100% { opacity: 1; } 
        }

        /* RESPONSIVE QUERIES */
        @media (max-width: 1024px) {
          .footer-grid { grid-template-columns: 1fr; gap: 48px; }
          .footer-brand-col { max-width: 400px; }
        }
        
        @media (max-width: 768px) {
          .footer-links-grid { grid-template-columns: repeat(2, 1fr); gap: 32px 16px; }
        }
        
        @media (max-width: 640px) {
          .footer-grid { padding: 0 24px 48px; }
          .fb-content { flex-direction: column; justify-content: center; text-align: center; }
        }
      `}</style>
    </footer>
  )
}