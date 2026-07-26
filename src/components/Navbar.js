// src/components/Navbar.js
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { Menu, X, LogIn, LayoutDashboard, ShieldCheck } from 'lucide-react'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [session, setSession] = useState(null)
  const router = useRouter()

  // Custom JWT Session Check
  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch('/api/user/profile')
        if (res.ok) {
          const data = await res.json()
          setSession(data.user) // Set session if logged in
        } else {
          setSession(null) // Clear if unauthorized
        }
      } catch (err) {
        setSession(null)
      }
    }
    checkSession()
  }, [router.asPath]) // Re-check whenever the user navigates

  // Handle Secure Logout
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      setSession(null)
      setIsOpen(false)
      router.push('/')
    } catch (error) {
      console.error('Logout failed', error)
    }
  }

  // Close mobile menu on route change
  useEffect(() => {
    const handleRouteChange = () => setIsOpen(false)
    router.events.on('routeChangeComplete', handleRouteChange)
    return () => router.events.off('routeChangeComplete', handleRouteChange)
  }, [router])

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  return (
    <>
      <nav className="navbar">
        <div className="nav-container">
          <Link href="/" className="brand-logo">
            <span className="brand-dot"></span>
            CredentialStore
          </Link>

          {/* Navigation Actions */}
          <div className="nav-actions">
            {session ? (
              <Link href="/dashboard" className="nav-link">
                <LayoutDashboard size={18} /> 
                <span className="nav-text">Dashboard</span>
              </Link>
            ) : (
              <Link href="/login" className="nav-link">
                <LogIn size={18} /> 
                <span className="nav-text">Client Login</span>
              </Link>
            )}
            
            {/* Hamburger Menu Trigger */}
            <button 
              className="menu-trigger" 
              onClick={() => setIsOpen(true)}
              aria-label="Open Services"
            >
              <Menu size={24} />
            </button>
          </div>
        </div>
      </nav>

      {/* Premium Mobile / Services Overlay */}
      <div className={`nav-overlay ${isOpen ? 'active' : ''}`}>
        <div className="overlay-header">
          <Link href="/" className="brand-logo overlay-logo">
            <span className="brand-dot"></span>
            CredentialStore
          </Link>
          <button className="close-btn" onClick={() => setIsOpen(false)}>
            <X size={28} />
          </button>
        </div>

        <div className="overlay-content">
          <div className="overlay-links">
            <Link href="/storefront" className="overlay-link">Creditionals</Link>
            
            {session ? (
              <>
                <Link href="/dashboard" className="overlay-link">Dashboard & Code History</Link>
                <button 
                  onClick={handleLogout} 
                  className="overlay-link text-left"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link href="/login" className="overlay-link">Client Authentication</Link>
            )}
          </div>

          <div className="overlay-footer">
            <div className="security-badge">
              <ShieldCheck size={16} /> 
              <span>256-bit Encrypted Delivery</span>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        /* MAIN NAVBAR (Dark Green Glassmorphism) */
        .navbar { 
          position: sticky; 
          top: 0; 
          z-index: 40; 
          background: rgba(6, 32, 29, 0.85);
          backdrop-filter: blur(12px); 
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(54, 186, 173, 0.15); 
        }
        
        .nav-container { 
          max-width: 1200px; 
          margin: 0 auto; 
          padding: 16px 24px; 
          display: flex; 
          align-items: center; 
          justify-content: space-between; 
        }
        
        /* GLOBAL BRAND & LINK STYLES */
        :global(.brand-logo) { 
          display: flex; 
          align-items: center; 
          gap: 8px; 
          font-size: 18px; 
          font-weight: 900; 
          color: #fff; 
          letter-spacing: -0.02em; 
          text-decoration: none; 
          transition: opacity 0.2s;
        }
        :global(.brand-logo:hover) { opacity: 0.8; }
        
        .brand-dot { 
          width: 8px; 
          height: 8px; 
          background: #36baad; 
          border-radius: 50%; 
          box-shadow: 0 0 8px rgba(54,186,173,0.5);
        }

        .nav-actions { 
          display: flex; 
          align-items: center; 
          gap: 20px; 
        }

        :global(.nav-link) { 
          display: flex; 
          align-items: center; 
          gap: 8px; 
          font-size: 12px; 
          font-weight: 700; 
          color: #e2e8f0; 
          text-transform: uppercase; 
          letter-spacing: 0.05em; 
          transition: color 0.2s, transform 0.2s; 
          text-decoration: none; 
        }
        :global(.nav-link:hover) { 
          color: #36baad; 
          transform: translateY(-1px);
        }

        .menu-trigger { 
          background: rgba(54, 186, 173, 0.08); 
          border: 1px solid rgba(54, 186, 173, 0.2); 
          cursor: pointer; 
          color: #e2e8f0; 
          display: flex; 
          align-items: center; 
          justify-content: center; 
          padding: 8px; 
          border-radius: 8px; 
          transition: all 0.2s ease; 
        }
        .menu-trigger:hover { 
          background: rgba(54, 186, 173, 0.2); 
          border-color: rgba(54, 186, 173, 0.5);
          color: #36baad; 
        }
        
        /* OVERLAY STYLES */
        .nav-overlay { 
          position: fixed; 
          top: 0; 
          left: 0; 
          width: 100%; 
          height: 100vh; 
          background: #06201d; 
          background-image: radial-gradient(circle at 50% 10%, rgba(54,186,173,0.15), transparent 65%);
          z-index: 50; 
          display: flex; 
          flex-direction: column; 
          opacity: 0; 
          pointer-events: none; 
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); 
          transform: translateY(-10px); 
        }
        .nav-overlay.active { 
          opacity: 1; 
          pointer-events: all; 
          transform: translateY(0); 
        }
        
        .overlay-header { 
          display: flex; 
          align-items: center; 
          justify-content: space-between; 
          padding: 24px; 
          border-bottom: 1px solid rgba(54, 186, 173, 0.15); 
        }
        .overlay-logo { color: #fff; }
        
        .close-btn { 
          background: rgba(54, 186, 173, 0.08); 
          border: 1px solid rgba(54, 186, 173, 0.2); 
          border-radius: 50%;
          color: #94a3b8; 
          cursor: pointer; 
          padding: 6px; 
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease; 
        }
        .close-btn:hover { 
          color: #36baad; 
          background: rgba(54, 186, 173, 0.15);
          border-color: #36baad;
          transform: rotate(90deg); 
        }
        
        .overlay-content { 
          flex: 1; 
          display: flex; 
          flex-direction: column; 
          justify-content: space-between; 
          padding: 48px 24px; 
          max-width: 1200px;
          margin: 0 auto;
          width: 100%;
        }
        .overlay-links { display: flex; flex-direction: column; gap: 24px; }
        
        .overlay-links :global(.overlay-link) { 
          background: none; 
          border: none; 
          font-size: 28px; 
          font-weight: 800; 
          color: #e2e8f0; 
          text-decoration: none; 
          transition: all 0.2s ease; 
          font-family: inherit; 
          cursor: pointer; 
          text-align: left;
        }
        .overlay-links :global(.overlay-link:hover) { 
          color: #36baad; 
          padding-left: 12px; 
        }
        
        .overlay-footer { margin-top: auto; }
        .security-badge { 
          display: inline-flex; 
          align-items: center; 
          gap: 8px; 
          color: #36baad; 
          background: rgba(54, 186, 173, 0.1);
          padding: 8px 16px;
          border-radius: 999px;
          font-size: 11px; 
          font-weight: 800; 
          text-transform: uppercase; 
          letter-spacing: 0.05em; 
        }

        /* RESPONSIVE QUERIES */
        @media (max-width: 768px) {
          .nav-actions { gap: 12px; }
          .nav-text { display: none; }
          .overlay-links :global(.overlay-link) { font-size: 24px; }
          :global(.nav-link) {
            background: rgba(54, 186, 173, 0.08);
            border: 1px solid rgba(54, 186, 173, 0.2);
            padding: 8px;
            border-radius: 8px;
          }
        }
      `}</style>
    </>
  )
}