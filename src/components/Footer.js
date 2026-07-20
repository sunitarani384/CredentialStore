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
            CredentialStore
          </Link>
          <p className="footer-desc">
            The marketplace for verified, single-issue digital credentials and service accounts. Built for precision and security.
          </p>
          <div className="footer-badges">
            <div className="badge"><Shield size={12}/> Secure</div>
            <div className="badge"><CheckCircle size={12}/> Verified</div>
          </div>
        </div>

        <div className="footer-links-col">
          <h4 className="footer-heading">Platform</h4>
          <Link href="/">Storefront</Link>
          <Link href="/login">Client Access</Link>
          <Link href="/dashboard">Asset Dashboard</Link>
        </div>

        <div className="footer-links-col">
          <h4 className="footer-heading">Legal</h4>
          <Link href="#">Terms of Service</Link>
          <Link href="#">Privacy Policy</Link>
          <Link href="#">Refund Policy</Link>
        </div>

        <div className="footer-contact-col">
          <h4 className="footer-heading">Support</h4>
          <p className="contact-text">Dedicated client support is available 24/7 for account-related inquiries.</p>
          <a href="mailto:support@credentialstore.com" className="contact-btn">
            <Mail size={14} /> Contact Desk
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="fb-content">
          <p>&copy; {currentYear} CredentialStore. All rights reserved.</p>
          <p className="sys-status">
            <span className="status-dot"></span> System Operational
          </p>
        </div>
      </div>

      <style jsx>{`
        .footer-root { background:#fff; border-top:1px solid #e2e8f0; padding-top:64px; font-family:-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
        
        .footer-grid { max-width:1200px; margin:0 auto; padding:0 24px 64px; display:grid; grid-template-columns:2fr 1fr 1fr 1.5fr; gap:48px; }
        
        
        .brand-dot { width:8px; height:8px; background:#36baad; border-radius:50%; }
        .footer-desc { font-size:13px; color:#64748b; line-height:1.6; margin-bottom:24px; max-width:320px; }
        
        .footer-badges { display:flex; gap:12px; }
        .badge { display:flex; align-items:center; gap:4px; font-size:10px; font-weight:800; text-transform:uppercase; letter-spacing:0.05em; color:#000080; background:#f1f5f9; padding:6px 10px; border-radius:4px; }
        
        .footer-heading { font-size:12px; font-weight:800; color:#0f172a; text-transform:uppercase; letter-spacing:0.05em; margin:0 0 20px; }
        .footer-links-col { display:flex; flex-direction:column; gap:12px; }
        /* Replace these lines in Footer.js */

:global(.footer-logo) { display:flex; align-items:center; gap:8px; font-size:18px; font-weight:900; color:#0f172a; margin-bottom:16px; text-decoration:none; }

.footer-links-col :global(a) { font-size:13px; font-weight:500; color:#64748b; transition:color 0.2s; text-decoration:none; }
.footer-links-col :global(a:hover) { color:#000080; }
        .footer-links-col a:hover { color:#000080; }
        
        .contact-text { font-size:13px; color:#64748b; line-height:1.5; margin-bottom:20px; }
        .contact-btn { display:inline-flex; align-items:center; gap:8px; font-size:12px; font-weight:700; color:#fff; background:#000080; padding:10px 16px; border-radius:4px; transition:background 0.2s; width:fit-content; }
        .contact-btn:hover { background:#36baad; }

        .footer-bottom { border-top:1px solid #f1f5f9; background:#f8fafc; padding:24px; }
        .fb-content { max-width:1200px; margin:0 auto; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:16px; font-size:12px; font-weight:600; color:#94a3b8; }
        
        .sys-status { display:flex; align-items:center; gap:6px; color:#059669; }
        .status-dot { width:6px; height:6px; background:#059669; border-radius:50%; animation:pulse 2s infinite; }

        @keyframes pulse { 0% { opacity:1; } 50% { opacity:0.4; } 100% { opacity:1; } }

        /* RESPONSIVE QUERIES */
        @media (max-width: 960px) {
          .footer-grid { grid-template-columns:1fr 1fr; gap:40px; }
          .footer-brand-col { grid-column:1 / -1; }
        }
        
        @media (max-width: 640px) {
          .footer-grid { grid-template-columns:1fr; gap:32px; padding:0 24px 48px; }
          .fb-content { flex-direction:column; justify-content:center; text-align:center; }
        }
      `}</style>
    </footer>
  )
}