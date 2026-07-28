// src/pages/refund.js
import Head from 'next/head'
import Layout from '../components/Layout'
import { ShieldAlert, RefreshCw, Ban, Mail, AlertTriangle, CheckCircle } from 'lucide-react'

export default function RefundPolicy() {
  const lastUpdated = "April 15, 2026" // You can change this date

  return (
    <Layout title="Refund Policy | LeosNow">
      <Head>
        <title>Refund & Replacement Policy | LeosNow</title>
        <meta name="description" content="Refund and replacement policy for digital credentials at LeosNow." />
      </Head>

      <div className="page-bg">
        <div className="glow-orb orb-1" />
        <div className="glow-orb orb-2" />

        <div className="legal-container">
          <div className="legal-header">
            <span className="hero-badge"><ShieldAlert size={14} /> Legal Policy</span>
            <h1 className="legal-title">Refund & <span className="highlight">Replacement Policy</span></h1>
            <p className="legal-subtitle">Effective Date: {lastUpdated}</p>
          </div>

          <div className="legal-content">
            
            {/* STRICT NO REFUND BANNER */}
            <div className="strict-warning-box">
              <div className="sw-icon"><AlertTriangle size={24} /></div>
              <div className="sw-text">
                <h3>Strict No-Refund Policy</h3>
                <p>Because our products are <strong>digitally delivered goods</strong> (credentials, software licenses, and service accounts), they cannot be "returned" once accessed. Therefore, <strong>all sales are final and we do not offer monetary refunds once a product is sold.</strong></p>
              </div>
            </div>

            <div className="policy-section">
              <h2><Ban size={18} className="icon-align"/> 1. Digital Goods Exemption</h2>
              <p>
                When you purchase a digital credential from LeosNow, the asset details (Username, Password, Keys, or License Codes) are instantly revealed and transferred to your vault. Due to the inherent nature of digital information, we cannot guarantee that the asset has not been viewed, copied, or utilized by the buyer. 
              </p>
              <p>
                By completing your purchase, you acknowledge and agree that you waive your right to a refund or chargeback under any consumer protection laws regarding digital goods.
              </p>
            </div>

            <div className="policy-section">
              <h2><RefreshCw size={18} className="icon-align"/> 2. The 24-Hour Replacement Guarantee</h2>
              <p>
                While we do not offer refunds, we stand by the quality of our inventory. Every credential is manually verified before listing. However, if you purchase an asset and find it to be non-functional <strong>at the exact time of delivery</strong>, we offer a strict Replacement Policy.
              </p>
              <ul className="legal-list">
                <li><CheckCircle size={14} color="#36baad"/> You must report the non-working credential within <strong>24 hours</strong> of the purchase timestamp.</li>
                <li><CheckCircle size={14} color="#36baad"/> You must provide valid proof (screenshots/screen recordings) demonstrating that the credential failed upon initial login.</li>
                <li><CheckCircle size={14} color="#36baad"/> Once our team verifies the claim, we will replace the asset with an identical or equivalent item from our inventory.</li>
              </ul>
              <div className="note-box">
                <strong>Note:</strong> We are not responsible for accounts that get banned, locked, or restricted <em>after</em> you have successfully logged in and taken ownership, as we cannot control how you utilize the asset.
              </div>
            </div>

            <div className="policy-section">
              <h2><ShieldAlert size={18} className="icon-align"/> 3. Fraud and Chargebacks</h2>
              <p>
                Any attempt to bypass our No-Refund policy by filing a fraudulent dispute or chargeback with your credit card issuer, bank, or payment gateway (such as Razorpay) will result in:
              </p>
              <ul className="legal-list">
                <li>Immediate and permanent suspension of your LeosNow account.</li>
                <li>Revocation of all previously purchased digital assets in your vault.</li>
                <li>Your details being submitted to anti-fraud networks utilized by digital merchants.</li>
              </ul>
            </div>

            <div className="policy-section">
              <h2><Mail size={18} className="icon-align"/> 4. Requesting Support</h2>
              <p>
                If you encounter an issue with your purchase, please do not file a dispute. Contact our support desk directly. Our team is trained to handle replacements swiftly and fairly.
              </p>
              <div className="contact-card">
                <p><strong>Support Email:</strong> leosnowawscode@leosnow.shop</p>
                <p><strong>Response Time:</strong> Within 12-24 hours</p>
                <button className="btn-primary" onClick={() => window.location.href = 'mailto:leosnowawscode@leosnow.shop'}>Email Support Desk</button>
              </div>
            </div>

          </div>
        </div>
      </div>

      <style jsx>{`
       /* ---------- Base Page Styles ---------- */
        .page-bg {
          position: relative;
          width: 100vw;
          margin-left: calc(50% - 50vw);
          margin-right: calc(50% - 50vw);
          min-height: calc(100vh - 200px);
          background: #060a13;
          color: #e2e8f0;
          padding: 64px 24px;
          overflow: hidden;
        }

        .glow-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.15;
          pointer-events: none;
        }
        .orb-1 { width: 400px; height: 400px; background: #36baad; top: -100px; left: -100px; }
        .orb-2 { width: 300px; height: 300px; background: #000080; bottom: 20%; right: -50px; }

        .legal-container {
          position: relative;
          z-index: 1;
          max-width: 800px;
          margin: 0 auto;
        }

        /* ---------- Header ---------- */
        .legal-header {
          text-align: center;
          margin-bottom: 48px;
        }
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
        .legal-title {
          font-size: 40px;
          font-weight: 900;
          color: #fff;
          margin: 0 0 12px;
          letter-spacing: -0.02em;
        }
        .highlight {
          background: linear-gradient(90deg, #36baad, #7ee8de);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .legal-subtitle {
          color: #64748b;
          font-size: 14px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        /* ---------- Content ---------- */
        .legal-content {
          background: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 48px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }

        /* Strict Warning Box */
        .strict-warning-box {
          display: flex;
          gap: 20px;
          background: rgba(220, 38, 38, 0.1);
          border: 1px solid rgba(220, 38, 38, 0.3);
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 40px;
        }
        .sw-icon {
          color: #ef4444;
          flex-shrink: 0;
        }
        .sw-text h3 {
          margin: 0 0 8px;
          color: #f87171;
          font-size: 18px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .sw-text p {
          margin: 0;
          color: #fecaca;
          font-size: 14px;
          line-height: 1.6;
        }

        /* Sections */
        .policy-section {
          margin-bottom: 40px;
        }
        .policy-section:last-child {
          margin-bottom: 0;
        }
        .policy-section h2 {
          font-size: 20px;
          font-weight: 800;
          color: #fff;
          margin: 0 0 16px;
          display: flex;
          align-items: center;
          gap: 10px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          padding-bottom: 12px;
        }
        .icon-align {
          color: #36baad;
        }
        .policy-section p {
          color: #94a3b8;
          font-size: 15px;
          line-height: 1.7;
          margin: 0 0 16px;
        }

        /* Lists */
        .legal-list {
          list-style: none;
          padding: 0;
          margin: 0 0 20px;
        }
        .legal-list li {
          position: relative;
          color: #cbd5e1;
          font-size: 14px;
          line-height: 1.6;
          margin-bottom: 12px;
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }
        .legal-list li::before {
          content: '—';
          color: #64748b;
          display: none; /* Hidden since we use Lucide icons inline */
        }

        /* Note Box */
        .note-box {
          background: rgba(255, 255, 255, 0.03);
          border-left: 3px solid #36baad;
          padding: 16px 20px;
          color: #cbd5e1;
          font-size: 13px;
          line-height: 1.6;
          border-radius: 0 8px 8px 0;
        }

        /* Contact Card */
        .contact-card {
          background: rgba(0, 0, 128, 0.1);
          border: 1px solid rgba(54, 186, 173, 0.2);
          border-radius: 12px;
          padding: 24px;
          margin-top: 24px;
        }
        .contact-card p {
          color: #e2e8f0;
          margin: 0 0 12px;
        }
        .btn-primary {
          background: #36baad;
          color: #06201d;
          border: none;
          padding: 12px 24px;
          border-radius: 6px;
          font-weight: 700;
          font-size: 13px;
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
          margin-top: 12px;
        }
        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(54,186,173,0.3);
        }

        /* ---------- Responsive ---------- */
        @media (max-width: 768px) {
          .legal-content {
            padding: 32px 24px;
          }
          .legal-title {
            font-size: 32px;
          }
          .strict-warning-box {
            flex-direction: column;
            gap: 16px;
          }
        }
        @media (max-width: 480px) {
          .page-bg {
            padding: 48px 16px;
          }
          .legal-content {
            padding: 24px 16px;
          }
          .policy-section h2 {
            font-size: 18px;
          }
        }
      `}</style>
    </Layout>
  )
}