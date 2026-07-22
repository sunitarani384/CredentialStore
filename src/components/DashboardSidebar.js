import { LayoutDashboard, UserCircle, ReceiptText, Key } from 'lucide-react'

export default function DashboardSidebar({ activeTab, setActiveTab }) {
  // Inside your component:
  const tabs = [
    { id: 'overview', label: 'Workspace Overview', icon: <LayoutDashboard size={16} /> },
    { id: 'credentials', label: 'Asset Vault & Support', icon: <Key size={16} /> },
    { id: 'transactions', label: 'Transaction Record', icon: <ReceiptText size={16} /> },
    { id: 'profile', label: 'Security & Profile', icon: <UserCircle size={16} /> },
  ]

  return (
    <nav className="sidebar-nav">
      <div className="nav-group">
        <span className="nav-label">Management</span>
        {tabs.map(tab => (
          <button 
            key={tab.id}
            className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <style jsx>{`
        .sidebar-nav { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); position: sticky; top: 24px; }
        .nav-label { display: block; font-size: 10px; font-weight: 800; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 12px; padding-left: 12px; }
        .nav-item { display: flex; align-items: center; gap: 10px; width: 100%; padding: 12px; background: transparent; border: none; border-radius: 6px; font-size: 13px; font-weight: 600; color: #64748b; text-align: left; cursor: pointer; transition: all 0.2s; margin-bottom: 4px; }
        .nav-item:hover { background: #f8fafc; color: #0f172a; }
        .nav-item.active { background: #000080; color: #fff; font-weight: 700; }
        
        @media (max-width: 1024px) {
          .sidebar-nav { position: static; display: flex; overflow-x: auto; padding: 12px; margin-bottom: 24px; }
          .nav-group { display: flex; gap: 8px; align-items: center; width: 100%; }
          .nav-label { display: none; }
          .nav-item { white-space: nowrap; margin-bottom: 0; padding: 10px 16px; }
        }
      `}</style>
    </nav>
  )
}