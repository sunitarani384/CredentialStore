// src/pages/admin/index.js
import { useState, useEffect } from 'react'
import { KeyRound, ShieldAlert } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { supabase } from '../../lib/supabase'

export default function AdminDashboard() {
  const [auth, setAuth] = useState(false)
  const [key, setKey] = useState('')
  const [credentials, setCredentials] = useState([])
  const [loading, setLoading] = useState(true)

  const handleLogin = (e) => {
    e.preventDefault()
    if (key === process.env.NEXT_PUBLIC_ADMIN_MASTERKEY) {
      setAuth(true)
      fetchData()
    } else {
      alert('Invalid Master Key')
    }
  }

  async function fetchData() {
    setLoading(true)
    const { data } = await supabase.from('credentials').select('*').order('created_at', { ascending: false })
    setCredentials(data || [])
    setLoading(false)
  }

  if (!auth) {
    return (
      <div className="gate-wrap">
        <form onSubmit={handleLogin} className="gate-form">
          <ShieldAlert size={32} color="#000080" className="gate-icon" />
          <h3>System Administrator</h3>
          <div className="gate-input-row">
            <KeyRound size={16} />
            <input 
              type="password" 
              placeholder="Enter Master Key" 
              value={key} 
              onChange={(e) => setKey(e.target.value)} 
            />
          </div>
          <button type="submit">Unlock System</button>
        </form>
        <style jsx>{`
          .gate-wrap { height:100vh; display:flex; align-items:center; justify-content:center; background:#0f172a; }
          .gate-form { background:#fff; padding:32px; border-radius:8px; width:100%; max-width:340px; text-align:center; }
          .gate-icon { margin-bottom:16px; }
          h3 { margin:0 0 24px; font-size:16px; text-transform:uppercase; letter-spacing:0.05em; color:#0f172a; }
          .gate-input-row { display:flex; align-items:center; gap:10px; background:#f8fafc; border:1px solid #e2e8f0; padding:10px 14px; border-radius:4px; margin-bottom:20px; color:#64748b; }
          .gate-input-row input { flex:1; border:none; background:transparent; outline:none; font-size:14px; font-family:monospace; }
          button { width:100%; background:#000080; color:#fff; border:none; padding:12px; font-weight:700; border-radius:4px; cursor:pointer; }
          button:hover { background:#36baad; }
        `}</style>
      </div>
    )
  }

  return (
    <AdminLayout title="Inventory Overview">
      <div className="admin-table-container">
        <div className="table-header">
          <div className="th-col">Title</div>
          <div className="th-col">Price</div>
          <div className="th-col">Status</div>
          <div className="th-col">Added</div>
        </div>
        
        {loading ? (
          <div className="tr-skel" />
        ) : (
          credentials.map(item => (
            <div key={item.id} className="table-row">
              <div className="td-col td-title">
                {item.title}
                <span className="td-id">{item.id.split('-')[0]}</span>
              </div>
              <div className="td-col font-mono">₹{item.price}</div>
              <div className="td-col">
                <span className={`status-badge ${item.status === 'available' ? 'bg-green' : 'bg-red'}`}>
                  {item.status}
                </span>
              </div>
              <div className="td-col font-mono text-xs">
                {new Date(item.created_at).toLocaleDateString()}
              </div>
            </div>
          ))
        )}
      </div>

      <style jsx>{`
        .admin-table-container { background:#fff; border:1px solid #e2e8f0; border-radius:8px; overflow:hidden; }
        .table-header { display:grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap:16px; padding:12px 20px; background:#f8fafc; border-bottom:2px solid #e2e8f0; font-size:11px; font-weight:700; text-transform:uppercase; color:#64748b; letter-spacing:0.05em; }
        .table-row { display:grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap:16px; padding:16px 20px; border-bottom:1px solid #f1f5f9; align-items:center; }
        .table-row:last-child { border-bottom:none; }
        .td-col { font-size:13px; color:#0f172a; font-weight:500; }
        .td-title { display:flex; flex-direction:column; gap:4px; }
        .td-id { font-size:10px; color:#94a3b8; font-family:monospace; }
        .font-mono { font-family:monospace; }
        .text-xs { font-size:11px; color:#64748b; }
        .status-badge { font-size:10px; font-weight:800; text-transform:uppercase; padding:4px 8px; border-radius:4px; letter-spacing:0.05em; }
        .bg-green { background:#dcfce7; color:#059669; }
        .bg-red { background:#fee2e2; color:#dc2626; }
        .tr-skel { height:40px; margin:16px; background:#f1f5f9; border-radius:4px; animation:shimmer 1.5s infinite; }
        @keyframes shimmer { 0%,100%{opacity:1}50%{opacity:0.5} }
      `}</style>
    </AdminLayout>
  )
}