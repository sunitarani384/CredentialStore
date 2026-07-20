// src/components/Navbar.js
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { Grid, X, LogIn, LayoutDashboard, ShieldCheck } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [session, setSession] = useState(null)
  const router = useRouter()

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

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

          {/* Desktop Navigation */}
          <div className="nav-desktop">
            {session ? (
              <Link href="/dashboard" className="nav-link">
                <LayoutDashboard size={14} /> Dashboard
              </Link>
            ) : (
              <Link href="/login" className="nav-link">
                <LogIn size={14} /> Client Login
              </Link>
            )}
            
            {/* Minimalist 9-dot Services/Menu Icon */}
            <button 
              className="menu-trigger desktop-only" 
              onClick={() => setIsOpen(true)}
              aria-label="Open Services"
            >
              <Grid size={20} />
            </button>
          </div>

          {/* Mobile Hamburger Trigger */}
          <button 
            className="menu-trigger mobile-only"
            onClick={() => setIsOpen(true)}
            aria-label="Open Mobile Menu"
          >
            <Grid size={24} />
          </button>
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
            <Link href="/storefront" className="overlay-link">Storefront</Link>
            
            {session ? (
              <>
                <Link href="/dashboard" className="overlay-link">My Assets</Link>
                <button 
                  onClick={() => supabase.auth.signOut()} 
                  className="overlay-link text-left"
                >
                  Secure Logout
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
        .navbar { position:sticky; top:0; z-index:40; background:rgba(255,255,255,0.95); backdrop-filter:blur(8px); border-bottom:1px solid #e2e8f0; }
        .nav-container { max-width:1200px; margin:0 auto; padding:16px 24px; display:flex; align-items:center; justify-content:space-between; }
        
        /* Replace these lines in Navbar.js */

:global(.brand-logo) { display:flex; align-items:center; gap:8px; font-size:18px; font-weight:900; color:#0f172a; letter-spacing:-0.02em; text-decoration:none; }

.nav-desktop :global(.nav-link) { display:flex; align-items:center; gap:6px; font-size:13px; font-weight:700; color:#334155; text-transform:uppercase; letter-spacing:0.05em; transition:color 0.2s; text-decoration:none; }
.nav-desktop :global(.nav-link:hover) { color:#000080; }

.overlay-links :global(.overlay-link) { background:none; border:none; font-size:28px; font-weight:800; color:#e2e8f0; text-decoration:none; transition:color 0.2s; font-family:inherit; cursor:pointer; }
.overlay-links :global(.overlay-link:hover) { color:#36baad; padding-left:8px; }
        .brand-dot { width:8px; height:8px; background:#36baad; border-radius:50%; }
        
        .nav-desktop { display:flex; align-items:center; gap:24px; }
        
        .nav-link:hover { color:#000080; }
        
        .menu-trigger { background:none; border:none; cursor:pointer; color:#000080; display:flex; align-items:center; justify-content:center; padding:6px; border-radius:6px; transition:all 0.2s; }
        .menu-trigger:hover { background:#f1f5f9; color:#36baad; }
        
        .mobile-only { display:none; }
        
        /* OVERLAY STYLES */
        .nav-overlay { position:fixed; top:0; left:0; width:100%; height:100vh; background:#0f172a; z-index:50; display:flex; flex-direction:column; opacity:0; pointer-events:none; transition:all 0.4s cubic-bezier(0.16, 1, 0.3, 1); transform:translateY(-10px); }
        .nav-overlay.active { opacity:1; pointer-events:all; transform:translateY(0); }
        
        .overlay-header { display:flex; align-items:center; justify-content:space-between; padding:24px; border-bottom:1px solid #1e293b; }
        .overlay-logo { color:#fff; }
        .close-btn { background:none; border:none; color:#94a3b8; cursor:pointer; padding:4px; transition:color 0.2s; }
        .close-btn:hover { color:#36baad; transform:rotate(90deg); }
        
        .overlay-content { flex:1; display:flex; flex-direction:column; justify-content:space-between; padding:48px 24px; }
        .overlay-links { display:flex; flex-direction:column; gap:24px; }
        
        .overlay-link:hover { color:#36baad; padding-left:8px; }
        .text-left { text-align:left; }
        
        .overlay-footer { margin-top:auto; }
        .security-badge { display:flex; align-items:center; gap:8px; color:#36baad; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; }

        /* RESPONSIVE QUERIES */
        @media (max-width: 768px) {
          .desktop-only { display:none; }
          .nav-link { display:none; } /* Hide text links on mobile */
          .mobile-only { display:flex; }
          .overlay-link { font-size:24px; }
        }
      `}</style>
    </>
  )
}