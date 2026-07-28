// src/pages/404.js
import Head from 'next/head'
import Link from 'next/link'
import Layout from '../components/Layout'
import { AlertTriangle, Home, ArrowLeft } from 'lucide-react'

export default function Custom404() {
  return (
    <Layout title="404 - Page Not Found | LeosNow">
      <Head>
        <title>404 - Not Found | LeosNow</title>
      </Head>

      <div className="page-bg">
        <div className="glow-orb orb-1" />
        <div className="glow-orb orb-2" />

        <div className="error-container">
          <div className="error-content">
            <span className="hero-badge">
              <AlertTriangle size={14} /> 404 Error
            </span>
            
            <h1 className="hero-title">
              Lost in the <span className="highlight">Void</span>
            </h1>
            
            <p className="hero-subtitle">
              The page or digital asset you are looking for has been moved, deleted, or never existed in our database.
            </p>
            
            <div className="hero-cta">
              <Link href="/" className="btn-primary flex-center">
                <Home size={16} /> Return to Storefront
              </Link>
              <button className="btn-outline flex-center" onClick={() => window.history.back()}>
                <ArrowLeft size={16} /> Go Back
              </button>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        /* ---------- Base Page Styles (Matched to index.js) ---------- */
        .page-bg {
          position: relative;
          width: 100vw;
          min-height: calc(100vh - 80px); /* Adjust based on navbar height */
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
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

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

        .glow-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.15;
          pointer-events: none;
        }
        .orb-1 { width: 400px; height: 400px; background: #36baad; top: 0%; left: -5%; }
        .orb-2 { width: 300px; height: 300px; background: #000080; bottom: 5%; right: -5%; }

        .error-container {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 600px;
          padding: 0 24px;
        }

        .error-content {
          background: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 24px;
          padding: 64px 48px;
          text-align: center;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          display: flex;
          flex-direction: column;
          align-items: center;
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
          margin-bottom: 24px;
        }

        .hero-title {
          font-size: 48px;
          font-weight: 900;
          color: #fff;
          margin: 0 0 16px;
          letter-spacing: -0.02em;
          line-height: 1.1;
        }
        
        .highlight {
          background: linear-gradient(90deg, #36baad, #7ee8de);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .hero-subtitle {
          color: #94a3b8;
          font-size: 15px;
          line-height: 1.6;
          margin: 0 0 40px;
          max-width: 400px;
          font-weight: 500;
        }

        .hero-cta {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
          justify-content: center;
          width: 100%;
        }

        .flex-center {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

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
          text-decoration: none;
        }
        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(54,186,173,0.4);
        }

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
        .btn-outline:hover {
          border-color: #36baad;
          background: rgba(255,255,255,0.05);
        }

        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        /* ---------- Responsive ---------- */
        @media (max-width: 640px) {
          .error-content {
            padding: 48px 24px;
          }
          .hero-title {
            font-size: 36px;
          }
          .hero-cta {
            flex-direction: column;
          }
          .btn-primary, .btn-outline {
            width: 100%;
          }
        }
      `}</style>
    </Layout>
  )
}