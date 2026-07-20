// src/pages/dashboard/index.js
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { Copy, CheckCircle, Shield } from 'lucide-react'
import Layout from '../../components/Layout'
import { supabase } from '../../lib/supabase'

export default function Dashboard() {
  const [session, setSession] = useState(null)
  const [purchases, setPurchases] = useState([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(null)
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push('/login')
      } else {
        setSession(session)
        fetchPurchases(session.user.id)
      }
    })
  }, [router])

  async function fetchPurchases(userId) {
    try {
      const { data, error } = await supabase
        .from('credentials')
        .select('*')
        .eq('buyer_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setPurchases(data || [])
    } catch (error) {
      console.error('Error fetching purchases:', error)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  if (loading || !session) return <Layout><div className="loading-state">Loading workspace...</div></Layout>

  return (
    <Layout title="My Dashboard">
      <div className="dash-header">
        <h1 className="dash-title">Acquired Assets</h1>
        <div className="user-email">Logged in as {session.user.email}</div>
      </div>

      <div className="inventory-list">
        {purchases.length === 0 ? (
          <div className="empty-state">No credentials purchased yet.</div>
        ) : (
          purchases.map(item => (
            <div key={item.id} className="asset-row">
              <div className="asset-info">
                <h3>{item.title}</h3>
                <span className="asset-id">ID: {item.id.split('-')[0]}</span>
              </div>
              
              <div className="asset-creds">
                <div className="cred-box">
                  <span className="cred-label">Username</span>
                  <div className="cred-value">
                    <code>{item.username}</code>
                    <button onClick={() => copyToClipboard(item.username, `user-${item.id}`)} className="copy-btn">
                      {copied === `user-${item.id}` ? <CheckCircle size={14} color="#059669"/> : <Copy size={14}/>}
                    </button>
                  </div>
                </div>
                <div className="cred-box">
                  <span className="cred-label">Password</span>
                  <div className="cred-value">
                    <code>{item.password}</code>
                    <button onClick={() => copyToClipboard(item.password, `pass-${item.id}`)} className="copy-btn">
                      {copied === `pass-${item.id}` ? <CheckCircle size={14} color="#059669"/> : <Copy size={14}/>}
                    </button>
                  </div>
                </div>
              </div>
              <div className="asset-status">
                <Shield size={16} color="#059669" /> Secured
              </div>
            </div>
          ))
        )}
      </div>

      <style jsx>{`
        .loading-state { padding:40px; text-align:center; color:#64748b; font-size:14px; font-weight:600; }
        .dash-header { display:flex; justify-content:space-between; align-items:flex-end; border-bottom:2px solid #0f172a; padding-bottom:16px; margin-bottom:32px; }
        .dash-title { margin:0; font-size:24px; font-weight:900; color:#0f172a; letter-spacing:-0.02em; }
        .user-email { font-size:12px; color:#64748b; font-weight:600; }
        
        .inventory-list { display:flex; flex-direction:column; gap:16px; }
        .asset-row { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:20px; background:#fff; border:1px solid #e2e8f0; padding:20px; border-radius:8px; }
        .asset-info h3 { margin:0 0 4px; font-size:15px; font-weight:700; color:#0f172a; }
        .asset-id { font-size:11px; font-family:monospace; color:#94a3b8; }
        
        .asset-creds { display:flex; gap:16px; flex:1; min-width:300px; }
        .cred-box { flex:1; display:flex; flex-direction:column; gap:6px; }
        .cred-label { font-size:10px; font-weight:800; text-transform:uppercase; color:#64748b; letter-spacing:0.05em; }
        .cred-value { display:flex; align-items:center; justify-content:space-between; background:#f8fafc; border:1px solid #e2e8f0; padding:8px 12px; border-radius:4px; }
        .cred-value code { font-size:13px; color:#000080; font-family:monospace; font-weight:600; }
        .copy-btn { background:none; border:none; cursor:pointer; color:#94a3b8; display:flex; align-items:center; padding:0; transition:color 0.2s; }
        .copy-btn:hover { color:#0f172a; }
        
        .asset-status { display:flex; align-items:center; gap:6px; font-size:12px; font-weight:700; color:#059669; background:#dcfce7; padding:6px 12px; border-radius:4px; }
        
        .empty-state { text-align:center; padding:48px; background:#fff; border:1px dashed #cbd5e1; border-radius:8px; font-size:13px; color:#64748b; }
      `}</style>
    </Layout>
  )
}