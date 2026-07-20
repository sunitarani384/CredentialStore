// src/components/Navigation.js
import Link from 'next/link'
import { Grid, LogIn } from 'lucide-react'

export default function Navigation({ user }) {
  return (
    <nav className="nav-container">
      <div className="nav-left">
        <Link href="/" className="brand-logo">
          <span className="brand-dot"></span>
          CredentialStore
        </Link>
      </div>
      
      <div className="nav-right">
        {user ? (
          <Link href="/dashboard" className="nav-btn">Dashboard</Link>
        ) : (
          <Link href="/login" className="nav-btn"><LogIn size={16} /> Login</Link>
        )}
        {/* Minimal 9-dot menu icon instead of standard mobile text menus */}
        <button className="menu-btn" title="Services/Menu">
          <Grid size={20} color="#000080" />
        </button>
      </div>

      <style jsx>{`
        .nav-container { display:flex; align-items:center; justify-content:space-between; padding:16px 24px; background:#fff; border-bottom:1px solid #e2e8f0; }
        .brand-logo { display:flex; align-items:center; gap:8px; font-size:16px; font-weight:800; color:#0f172a; text-decoration:none; }
        .brand-dot { width:8px; height:8px; background:#36baad; border-radius:50%; }
        .nav-right { display:flex; align-items:center; gap:16px; }
        .nav-btn { display:flex; align-items:center; gap:6px; font-size:13px; font-weight:600; color:#334155; text-decoration:none; transition:color 0.2s; }
        .nav-btn:hover { color:#000080; }
        .menu-btn { background:none; border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; padding:4px; border-radius:4px; transition:background 0.2s; }
        .menu-btn:hover { background:#f1f5f9; }
      `}</style>
    </nav>
  )
}