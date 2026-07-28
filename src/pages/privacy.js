// src/pages/privacy.js
import Head from 'next/head'
import Layout from '../components/Layout'
import { ShieldCheck, EyeOff, Lock, Database, Cookie, Mail } from 'lucide-react'

export default function PrivacyPolicy() {
  const lastUpdated = "April 15, 2026"

  return (
    <Layout title="Privacy Policy | LeosNow">
      <Head>
        <title>Privacy Policy | LeosNow</title>
        <meta name="description" content="Privacy Policy and data handling practices for LeosNow." />
      </Head>

      <div className="page-bg">
        <div className="glow-orb orb-1" />
        <div className="glow-orb orb-2" />

        <div className="legal-container">
          <div className="legal-header">
            <span className="hero-badge"><ShieldCheck size={14} /> Data Protection</span>
            <h1 className="legal-title">Privacy <span className="highlight">Policy</span></h1>
            <p className="legal-subtitle">Effective Date: {lastUpdated}</p>
          </div>

          <div className="legal-content">
            
            <div className="intro-box">
              <p>At <strong>LeosNow</strong>, your privacy and digital security are our top priorities. This Privacy Policy outlines how we collect, use, and protect your personal information when you use our marketplace to purchase digital assets, credentials, and software licenses.</p>
            </div>

            <div className="policy-section">
              <h2><Database size={18} className="icon-align"/> 1. Information We Collect</h2>
              <p>We collect minimal data required to provide our services securely and efficiently. This includes:</p>
              <ul className="legal-list">
                <li><strong>Account Data:</strong> Email addresses and secure passwords used for account creation and login.</li>
                <li><strong>Transaction Data:</strong> Payment history, order details, and wallet balance. (Note: We do not store raw credit card data; all financial transactions are processed securely via our gateway, such as Razorpay).</li>
                <li><strong>Technical Data:</strong> IP addresses, browser types, and session tokens to maintain security and prevent fraudulent activities.</li>
              </ul>
            </div>

            <div className="policy-section">
              <h2><EyeOff size={18} className="icon-align"/> 2. How We Use Your Information</h2>
              <p>The information we collect is strictly used to operate the LeosNow platform. Specifically, we use your data to:</p>
              <ul className="legal-list">
                <li>Provision and securely deliver digital credentials to your personal vault.</li>
                <li>Process payments, manage your corporate wallet, and track order fulfillment.</li>
                <li>Send transactional emails, including OTPs for password resets and purchase receipts.</li>
                <li>Monitor for fraudulent chargebacks and enforce our strict Terms of Service.</li>
              </ul>
            </div>

            <div className="policy-section">
              <h2><Lock size={18} className="icon-align"/> 3. Data Protection & Security</h2>
              <p>
                We employ enterprise-grade security measures to protect your data. Your information is stored in encrypted databases (via Supabase), and all data transmitted between your browser and our servers is secured using SSL/TLS protocols. Access to sensitive administrative systems is protected by master keys and strict authorization checks.
              </p>
            </div>

            <div className="policy-section">
              <h2><Cookie size={18} className="icon-align"/> 4. Cookies and Session Management</h2>
              <p>
                LeosNow uses strictly necessary cookies and local storage mechanisms (such as `sessionStorage`) to maintain your logged-in state, authenticate administrative access, and ensure the basic functionality of the platform. We do not use intrusive tracking cookies for third-party advertising.
              </p>
            </div>

            <div className="policy-section">
              <h2><ShieldCheck size={18} className="icon-align"/> 5. Information Sharing & Disclosure</h2>
              <p>
                <strong>We do not sell, rent, or trade your personal information.</strong> We only share your data with trusted third-party service providers (such as our payment gateways and database hosts) strictly for the purpose of operating the platform. We may also disclose information if required by law or to protect our rights against fraudulent activities.
              </p>
            </div>

            <div className="policy-section">
              <h2><Mail size={18} className="icon-align"/> 6. Contact & Data Requests</h2>
              <p>
                If you have questions about this Privacy Policy, wish to request the deletion of your account data, or need to report a security concern, please contact our data compliance team.
              </p>
              <div className="contact-card">
                <p><strong>Privacy Officer:</strong> leosnowawscode@leosnow.shop</p>
                <p><strong>Response Time:</strong> Within 24-48 hours</p>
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
          padding-left: 20px;
        }
        .legal-list li::before {
          content: '—';
          position: absolute;
          left: 0;
          color: #36baad;
          font-weight: bold;
        }
        .legal-list li strong {
          color: #fff;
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