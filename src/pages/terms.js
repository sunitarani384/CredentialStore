// src/pages/terms.js
import Head from 'next/head'
import Layout from '../components/Layout'
import { Scale, FileText, CheckCircle, ShieldAlert, Mail, UserCheck, Server, AlertTriangle } from 'lucide-react'

export default function TermsOfService() {
  const lastUpdated = "April 15, 2026"

  return (
    <Layout title="Terms of Service | LeosNow">
      <Head>
        <title>Terms of Service | LeosNow</title>
        <meta name="description" content="Terms of Service and user agreement for LeosNow." />
      </Head>

      <div className="page-bg">
        <div className="glow-orb orb-1" />
        <div className="glow-orb orb-2" />

        <div className="legal-container">
          <div className="legal-header">
            <span className="hero-badge"><Scale size={14} /> Legal Agreement</span>
            <h1 className="legal-title">Terms of <span className="highlight">Service</span></h1>
            <p className="legal-subtitle">Effective Date: {lastUpdated}</p>
          </div>

          <div className="legal-content">
            
            <div className="intro-box">
              <p>Welcome to <strong>LeosNow</strong>. By accessing our platform, registering an account, or purchasing any digital assets, you agree to be bound by these Terms of Service. Please read them carefully.</p>
            </div>

            <div className="policy-section">
              <h2><FileText size={18} className="icon-align"/> 1. Acceptance of Terms</h2>
              <p>
                By using the LeosNow marketplace, you represent that you are of legal age to form a binding contract and are not a person barred from receiving services under the laws of your applicable jurisdiction. If you do not agree to these terms, you must not access or use our services.
              </p>
            </div>

            <div className="policy-section">
              <h2><Server size={18} className="icon-align"/> 2. Description of Services</h2>
              <p>
                LeosNow operates as a premium digital marketplace providing verified digital credentials, software licenses, VPS servers, and service accounts. 
              </p>
              <ul className="legal-list">
                <li><CheckCircle size={14} color="#36baad"/> <strong>As-Is Delivery:</strong> All digital assets are provided "as-is" and are verified to be working at the exact moment of delivery.</li>
                <li><CheckCircle size={14} color="#36baad"/> <strong>Single-Issue Provisioning:</strong> Assets are provisioned precisely once to the buyer. LeosNow does not resell the same specific credential to multiple users.</li>
              </ul>
            </div>

            <div className="policy-section">
              <h2><UserCheck size={18} className="icon-align"/> 3. User Conduct and Responsibilities</h2>
              <p>
                As a client of LeosNow, you agree to use the purchased digital assets responsibly and in accordance with the terms of the original asset providers. You strictly agree <strong>NOT</strong> to:
              </p>
              <ul className="legal-list">
                <li><AlertTriangle size={14} color="#ef4444"/> Use the purchased credentials for any illegal, fraudulent, or malicious activities.</li>
                <li><AlertTriangle size={14} color="#ef4444"/> Utilize the assets to distribute malware, spam, or engage in unauthorized data scraping.</li>
                <li><AlertTriangle size={14} color="#ef4444"/> Attempt to bypass our checkout system, exploit platform vulnerabilities, or manipulate the corporate wallet system.</li>
              </ul>
              <div className="note-box">
                <strong>Violation Consequence:</strong> Any breach of these rules will result in immediate account termination without refund and permanent IP banning.
              </div>
            </div>

            <div className="policy-section">
              <h2><ShieldAlert size={18} className="icon-align"/> 4. Payments, Wallet, and Refunds</h2>
              <p>
                All transactions on LeosNow are processed securely. You may fund your Corporate Wallet via our integrated payment gateways (e.g., Razorpay). 
              </p>
              <p>
                Because we deal in digital goods, <strong>all sales are final</strong>. We enforce a strict No-Refund policy once the digital asset details have been revealed. For details on our 24-hour non-functional replacement guarantee, please refer to our <a href="/refund" className="inline-link">Refund & Replacement Policy</a>.
              </p>
            </div>

            <div className="policy-section">
              <h2><Scale size={18} className="icon-align"/> 5. Limitation of Liability</h2>
              <p>
                LeosNow serves solely as a marketplace and provisioning service. Once you have successfully logged into a purchased account or activated a license, our liability ends. 
              </p>
              <p>
                We are <strong>not responsible</strong> for third-party actions, including but not limited to: account bans, region locks, password resets initiated by the original platform provider, or loss of access due to your actions post-purchase. In no event shall LeosNow be liable for any indirect, incidental, or consequential damages arising from the use of our digital assets.
              </p>
            </div>

            <div className="policy-section">
              <h2><Mail size={18} className="icon-align"/> 6. Contact Information</h2>
              <p>
                If you have any questions regarding these Terms of Service or require clarification regarding acceptable use, please contact our administrative team.
              </p>
              <div className="contact-card">
                <p><strong>Legal & Compliance Desk:</strong> leosnowawscode@leosnow.shop</p>
                <p><strong>Response Time:</strong> 24-48 business hours</p>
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

        .intro-box {
          background: rgba(54, 186, 173, 0.05);
          border: 1px solid rgba(54, 186, 173, 0.15);
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 40px;
          color: #cbd5e1;
          font-size: 14px;
          line-height: 1.6;
        }
        .intro-box p { margin: 0; }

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

        .inline-link {
          color: #36baad;
          text-decoration: underline;
          text-underline-offset: 2px;
          transition: color 0.2s;
        }
        .inline-link:hover {
          color: #7ee8de;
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

        /* Note Box */
        .note-box {
          background: rgba(239, 68, 68, 0.05);
          border-left: 3px solid #ef4444;
          padding: 16px 20px;
          color: #fecaca;
          font-size: 13px;
          line-height: 1.6;
          border-radius: 0 8px 8px 0;
          margin-top: 16px;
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
        .contact-card p:last-child {
          margin: 0;
        }

        /* ---------- Responsive ---------- */
        @media (max-width: 768px) {
          .legal-content {
            padding: 32px 24px;
          }
          .legal-title {
            font-size: 32px;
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