// src/components/AdminLayout.js
import { useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { LayoutDashboard, Upload, Users, LogOut, FolderTree, File, Menu, X, IndianRupee } from 'lucide-react'

export default function AdminLayout({ children, title }) {
  const router = useRouter()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const handleLogout = () => {
    // Clear the admin session
    sessionStorage.removeItem('admin_authenticated')
    // Redirect to the admin login gate
    router.push('/admin')
    // Optional: force a page reload if they are already on /admin to reset state
    if (router.pathname === '/admin') {
      window.location.reload()
    }
  }

  return (
    <div className="admin-root">
      <Head>
        <title>{title} | Admin Portal</title>
      </Head>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}

      <aside className={`admin-sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand-box">Admin</div>
          <button className="close-sidebar-btn" onClick={() => setIsSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>
        
        <nav className="sidebar-nav">
          <Link href="/admin" className="nav-item" onClick={() => setIsSidebarOpen(false)}>
            <LayoutDashboard size={16} /> Dashboard
          </Link>
          <Link href="/admin/categories" className="nav-item" onClick={() => setIsSidebarOpen(false)}>
            <FolderTree size={16} /> Categories
          </Link>
          <Link href="/admin/upload" className="nav-item" onClick={() => setIsSidebarOpen(false)}>
            <Upload size={16} /> Publish Credential
          </Link>
          <Link href="/admin/requests" className="nav-item" onClick={() => setIsSidebarOpen(false)}>
            <File size={16} /> Requests
          </Link>
          <Link href="/admin/earnings" className="nav-item" onClick={() => setIsSidebarOpen(false)}>
            <IndianRupee size={16} /> Earning
          </Link>
          <Link href="/admin/users" className="nav-item" onClick={() => setIsSidebarOpen(false)}>
            <Users size={16} /> Clients
          </Link>
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={14} /> Exit Admin
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="main-header">
          <button className="mobile-menu-btn" onClick={() => setIsSidebarOpen(true)}>
            <Menu size={24} />
          </button>
          <h1 className="page-title">{title}</h1>
        </header>
        <div className="main-content">
          {children}
        </div>
      </main>

      <style jsx>{`
        .admin-root { display:flex; height:100vh; background:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
        
        /* Sidebar Styling */
        .admin-sidebar { width:240px; background:#0f172a; color:#f8fafc; display:flex; flex-direction:column; flex-shrink:0; transition: transform 0.3s ease; z-index: 50; }
        .sidebar-header { padding:24px; border-bottom:1px solid #1e293b; display: flex; justify-content: space-between; align-items: center; }
        .brand-box { font-size:12px; font-weight:800; letter-spacing:0.1em; text-transform:uppercase; color:#36baad; }
        .close-sidebar-btn { display: none; background: none; border: none; color: #94a3b8; cursor: pointer; }
        
        .sidebar-nav { flex:1; padding:24px 12px; display:flex; flex-direction:column; gap:4px; overflow-y: auto; }
        .sidebar-nav :global(.nav-item) { display:flex; align-items:center; gap:10px; padding:10px 12px; color:#cbd5e1; text-decoration:none; font-size:13px; font-weight:600; border-radius:6px; transition:all 0.2s; }
        .sidebar-nav :global(.nav-item:hover) { background:#1e293b; color:#fff; }
        
        .sidebar-footer { padding:24px 12px; border-top:1px solid #1e293b; }
        .logout-btn { width:100%; display:flex; align-items:center; justify-content:center; gap:8px; background:transparent; border:1px solid #334155; color:#94a3b8; padding:10px; font-size:12px; font-weight:600; border-radius:6px; cursor:pointer; transition:all 0.2s; }
        .logout-btn:hover { background:#1e293b; color:#fff; }
        
        /* Main Content Styling */
        .admin-main { flex:1; display:flex; flex-direction:column; overflow:hidden; }
        .main-header { background:#fff; padding:20px 32px; border-bottom:1px solid #e2e8f0; display: flex; align-items: center; gap: 16px; }
        .mobile-menu-btn { display: none; background: none; border: none; cursor: pointer; color: #0f172a; padding: 0; }
        .page-title { margin:0; font-size:18px; font-weight:800; color:#0f172a; }
        .main-content { flex:1; overflow-y:auto; padding:32px; }

        /* Mobile Overlay */
        .sidebar-overlay { display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.5); z-index: 40; backdrop-filter: blur(2px); }

        /* Responsive Mobile Layout */
        @media (max-width: 768px) {
          .admin-sidebar { position: fixed; top: 0; bottom: 0; left: 0; transform: translateX(-100%); }
          .admin-sidebar.open { transform: translateX(0); }
          .close-sidebar-btn { display: block; }
          .sidebar-overlay { display: block; }
          .mobile-menu-btn { display: block; }
          .main-header { padding: 16px 24px; }
          .main-content { padding: 24px 16px; }
        }
      `}</style>
    </div>
  )
}