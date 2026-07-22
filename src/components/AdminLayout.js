// src/components/AdminLayout.js
import Head from 'next/head'
import Link from 'next/link'
import { LayoutDashboard, Upload, Users, LogOut, FolderTree, File } from 'lucide-react' // Swapped Activity for Users

export default function AdminLayout({ children, title }) {
  return (
    <div className="admin-root">
      <Head>
        <title>{title} | Admin Portal</title>
      </Head>

      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <div className="brand-box">Admin</div>
        </div>
        
        <nav className="sidebar-nav">
          <Link href="/admin" className="nav-item">
            <LayoutDashboard size={16} /> Dashboard
          </Link>
          <Link href="/admin/categories" className="nav-item">
            <FolderTree size={16} /> Categories
          </Link>
          <Link href="/admin/upload" className="nav-item">
            <Upload size={16} /> Publish Credential
          </Link>
          <Link href="/admin/requests" className="nav-item">
            <File size={16} /> Requests
          </Link>
          <Link href="/admin/users" className="nav-item">
            {/* UPDATED: Changed to Users icon and "Clients" label */}
            <Users size={16} /> Clients
          </Link>
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn">
            <LogOut size={14} /> Exit Admin
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="main-header">
          <h1 className="page-title">{title}</h1>
        </header>
        <div className="main-content">
          {children}
        </div>
      </main>

      <style jsx>{`
        .admin-root { display:flex; height:100vh; background:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
        .admin-sidebar { width:240px; background:#0f172a; color:#f8fafc; display:flex; flex-direction:column; flex-shrink:0; }
        .sidebar-header { padding:24px; border-bottom:1px solid #1e293b; }
        .brand-box { font-size:12px; font-weight:800; letter-spacing:0.1em; text-transform:uppercase; color:#36baad; }
        .sidebar-nav { flex:1; padding:24px 12px; display:flex; flex-direction:column; gap:4px; }
        
        .sidebar-nav :global(.nav-item) { display:flex; align-items:center; gap:10px; padding:10px 12px; color:#cbd5e1; text-decoration:none; font-size:13px; font-weight:600; border-radius:6px; transition:all 0.2s; }
        .sidebar-nav :global(.nav-item:hover) { background:#1e293b; color:#fff; }
        
        .sidebar-footer { padding:24px 12px; border-top:1px solid #1e293b; }
        .logout-btn { width:100%; display:flex; align-items:center; justify-content:center; gap:8px; background:transparent; border:1px solid #334155; color:#94a3b8; padding:10px; font-size:12px; font-weight:600; border-radius:6px; cursor:pointer; transition:all 0.2s; }
        .logout-btn:hover { background:#1e293b; color:#fff; }
        
        .admin-main { flex:1; display:flex; flex-direction:column; overflow:hidden; }
        .main-header { background:#fff; padding:20px 32px; border-bottom:1px solid #e2e8f0; }
        .page-title { margin:0; font-size:18px; font-weight:800; color:#0f172a; }
        .main-content { flex:1; overflow-y:auto; padding:32px; }
      `}</style>
    </div>
  )
}