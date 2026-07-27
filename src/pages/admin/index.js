// src/pages/admin/index.js
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { KeyRound, ShieldAlert, Package, FolderTree, Ticket, Users, ArrowUpRight, IndianRupee, TrendingUp, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { supabase } from '../../lib/supabase'

export default function AdminDashboard() {
  const router = useRouter()
  const [auth, setAuth] = useState(false)
  const [key, setKey] = useState('')
  const [loading, setLoading] = useState(true)
  
  // --- AUTH FLOW STATES (Moved to top level to fix React Hooks error) ---
  const [authMode, setAuthMode] = useState('login') // 'login', 'forgot', 'reset'
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [msg, setMsg] = useState(null)
  
  // Table Data State
  const [credentials, setCredentials] = useState([])
  const [soldInventory, setSoldInventory] = useState([])
  
  // State for grouping accordion
  const [expandedGroups, setExpandedGroups] = useState({})

  const toggleGroup = (title) => {
    setExpandedGroups(prev => ({ ...prev, [title]: !prev[title] }))
  }

  // Stats State
  const [stats, setStats] = useState({
    totalInventory: 0,
    categoriesCount: 0,
    pendingRequests: 0,
    totalClients: 0,
    totalEarning: 0,
    todayEarning: 0
  })

  // Check for active session on component mount
  useEffect(() => {
    if (sessionStorage.getItem('admin_authenticated') === 'true') {
      setAuth(true)
      fetchData()
    } else {
      setLoading(false)
    }
  }, [])

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMsg(null)
    
    try {
      // 1. Check Primary Environment Password
      if (key === process.env.NEXT_PUBLIC_ADMIN_MASTERKEY) {
        sessionStorage.setItem('admin_authenticated', 'true')
        setAuth(true)
        fetchData()
        return
      }

      // 2. Check Secondary Database Password
      const { data, error } = await supabase
        .from('admin_settings')
        .select('setting_value')
        .eq('setting_key', 'admin_password')
        .single()

      if (!error && data && key === data.setting_value) {
        sessionStorage.setItem('admin_authenticated', 'true')
        setAuth(true)
        fetchData()
        return
      }

      // If both checks fail
      setMsg({ type: 'error', text: 'Invalid Master Key' })
      
    } catch (err) {
      console.error('Login validation error:', err)
      setMsg({ type: 'error', text: 'Authentication error. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const handleSendOtp = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMsg(null)
    try {
      const res = await fetch('/api/admin/send-otp', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setMsg({ type: 'success', text: data.message })
      setAuthMode('reset')
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMsg(null)
    try {
      const res = await fetch('/api/admin/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otp, newPassword })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      alert('Password updated successfully! Please log in with your new credentials.')
      setAuthMode('login')
      setKey('')
      setOtp('')
      setNewPassword('')
      setMsg(null)
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  async function fetchData() {
    setLoading(true)
    try {
      // 1. Fetch Recent Credentials Inventory (Larger batch for grouping)
      const { data: credsData } = await supabase
        .from('credentials')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100)

      // 1b. Fetch Latest SOLD Inventory (Just grab the exact 10 latest, no grouping needed)
      const { data: soldData } = await supabase
        .from('credentials')
        .select('*')
        .eq('status', 'sold')
        .order('created_at', { ascending: false })
        .limit(10)

      // Grouping helper to merge bulk assets by title and store children
      const groupData = (data) => {
        const grouped = data.reduce((acc, curr) => {
          if (!acc[curr.title]) {
            acc[curr.title] = { ...curr, count: 0, items: [] }
          }
          acc[curr.title].count += 1
          acc[curr.title].items.push(curr)
          return acc
        }, {})
        return Object.values(grouped).slice(0, 10) // Keep top 10 unique groups
      }

      setCredentials(groupData(credsData || []))
      setSoldInventory(soldData || []) // Keep strictly individual records for Sold table

      // 1c. NEW FIX: Fetch the TRUE count of Available Inventory for the Stat Card
      const { count: inventoryCount } = await supabase
        .from('credentials')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'available')

      // 2. Fetch Categories Count
      const { count: catCount } = await supabase
        .from('categories')
        .select('id', { count: 'exact', head: true })

      // 3. Fetch Pending Support Requests Count
      const { count: reqCount } = await supabase
        .from('support_requests')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending')

      // 4. Fetch Registered Clients Count
      const { count: usersCount } = await supabase
        .from('custom_users')
        .select('id', { count: 'exact', head: true })

      // 5. Fetch & Calculate Actual Earnings (All Fiat Inbound)
      const { data: fiatData } = await supabase
        .from('transactions')
        .select('amount, created_at')
        .eq('payment_method', 'razorpay')

      let totalEarning = 0
      let todayEarning = 0

      if (fiatData) {
        const todayStr = new Date().toISOString().split('T')[0]
        
        fiatData.forEach(tx => {
          const amt = parseFloat(tx.amount) || 0
          totalEarning += amt
          if (tx.created_at.startsWith(todayStr)) {
            todayEarning += amt
          }
        })
      }

      setStats({
        totalInventory: inventoryCount || 0,
        categoriesCount: catCount || 0,
        pendingRequests: reqCount || 0,
        totalClients: usersCount || 0,
        totalEarning,
        todayEarning
      })
    } catch (err) {
      console.error('Error fetching admin stats:', err)
    } finally {
      setLoading(false)
    }
  }
  
  if (!auth) {
    return (
      <div className="gate-wrap">
        <div className="gate-form">
          <ShieldAlert size={32} color="#000080" className="gate-icon" />
          <h3>System Administrator</h3>
          
          {msg && (
            <div className={`gate-msg ${msg.type}`}>
              {msg.text}
            </div>
          )}

          {authMode === 'login' && (
            <form onSubmit={handleLogin}>
              <div className="gate-input-row">
                <KeyRound size={16} />
                <input 
                  type="password" 
                  placeholder="Enter Master Key" 
                  value={key} 
                  onChange={(e) => setKey(e.target.value)} 
                  disabled={loading}
                  required
                />
              </div>
              <button type="submit" disabled={loading}>
                {loading ? 'Verifying...' : 'Unlock System'}
              </button>
              <div className="gate-links">
                <button type="button" className="text-btn" onClick={() => { setAuthMode('forgot'); setMsg(null); }}>
                  Forgot Database Password?
                </button>
              </div>
            </form>
          )}

          {authMode === 'forgot' && (
            <form onSubmit={handleSendOtp}>
              <p className="gate-desc">Enter to receive a 6-digit verification code via email to reset your database password.</p>
              <button type="submit" disabled={loading} style={{ marginBottom: '16px' }}>
                {loading ? 'Sending OTP...' : 'Send Verification Code'}
              </button>
              <div className="gate-links">
                <button type="button" className="text-btn" onClick={() => { setAuthMode('login'); setMsg(null); }}>
                  Back to Login
                </button>
              </div>
            </form>
          )}

          {authMode === 'reset' && (
            <form onSubmit={handleResetPassword}>
              <div className="gate-input-row" style={{ marginBottom: '12px' }}>
                <input 
                  type="text" 
                  placeholder="Enter 6-Digit OTP" 
                  value={otp} 
                  onChange={(e) => setOtp(e.target.value)} 
                  disabled={loading}
                  maxLength={6}
                  style={{ width: '100%', textAlign: 'center', letterSpacing: '2px', fontWeight: 'bold' }}
                  required
                />
              </div>
              <div className="gate-input-row" style={{ marginBottom: '16px' }}>
                <input 
                  type="password" 
                  placeholder="Enter New Password" 
                  value={newPassword} 
                  onChange={(e) => setNewPassword(e.target.value)} 
                  disabled={loading}
                  required
                />
              </div>
              <button type="submit" disabled={loading} style={{ marginBottom: '16px' }}>
                {loading ? 'Updating...' : 'Confirm New Password'}
              </button>
              <div className="gate-links">
                <button type="button" className="text-btn" onClick={() => { setAuthMode('login'); setMsg(null); }}>
                  Cancel
                </button>
              </div>
            </form>
          )}

        </div>
        <style jsx>{`
          .gate-wrap { height:100vh; display:flex; align-items:center; justify-content:center; background:#0f172a; }
          .gate-form { background:#fff; padding:32px; border-radius:8px; width:100%; max-width:360px; text-align:center; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1); }
          .gate-icon { margin-bottom:16px; }
          h3 { margin:0 0 20px; font-size:16px; text-transform:uppercase; letter-spacing:0.05em; color:#0f172a; }
          .gate-desc { font-size: 12px; color: #64748b; line-height: 1.5; margin-bottom: 20px; text-align: left; }
          .gate-msg { font-size: 11px; font-weight: 700; padding: 10px; border-radius: 4px; margin-bottom: 16px; text-align: left; }
          .gate-msg.success { background: #dcfce7; color: #059669; }
          .gate-msg.error { background: #fee2e2; color: #dc2626; }
          .gate-input-row { display:flex; align-items:center; gap:10px; background:#f8fafc; border:1px solid #e2e8f0; padding:10px 14px; border-radius:4px; margin-bottom:20px; color:#64748b; }
          .gate-input-row input { flex:1; border:none; background:transparent; outline:none; font-size:14px; font-family:monospace; }
          button[type="submit"] { width:100%; background:#000080; color:#fff; border:none; padding:12px; font-weight:700; border-radius:4px; cursor:pointer; text-transform: uppercase; font-size: 12px; letter-spacing: 0.05em; transition: background 0.2s; }
          button[type="submit"]:hover:not(:disabled) { background:#36baad; }
          button[type="submit"]:disabled { opacity: 0.7; cursor: not-allowed; }
          .gate-links { margin-top: 12px; }
          .text-btn { background: none; border: none; color: #000080; font-size: 12px; font-weight: 700; cursor: pointer; padding: 0; text-decoration: underline; }
          .text-btn:hover { color: #36baad; }
        `}</style>
      </div>
    )
  }

  return (
    <AdminLayout title="System Overview">
      {/* --- CLICKABLE STAT CARDS --- */}
      <div className="stats-grid">
        
        <div className="stat-card c-blue" onClick={() => router.push('/admin/upload')}>
          <div className="sc-header">
            <span className="sc-icon blue-bg"><Package size={18} /></span>
            <span className="sc-action"><ArrowUpRight size={14} /> Publish</span>
          </div>
          <div className="sc-body">
            <span className="sc-value">{stats.totalInventory}</span>
            <span className="sc-label">Total Inventory Assets</span>
          </div>
        </div>

        <div className="stat-card c-teal" onClick={() => router.push('/admin/categories')}>
          <div className="sc-header">
            <span className="sc-icon teal-bg"><FolderTree size={18} /></span>
            <span className="sc-action"><ArrowUpRight size={14} /> Manage</span>
          </div>
          <div className="sc-body">
            <span className="sc-value">{stats.categoriesCount}</span>
            <span className="sc-label">Active Categories</span>
          </div>
        </div>

        <div className="stat-card c-red" onClick={() => router.push('/admin/requests')}>
          <div className="sc-header">
            <span className="sc-icon red-bg"><Ticket size={18} /></span>
            <span className="sc-action"><ArrowUpRight size={14} /> View Desk</span>
          </div>
          <div className="sc-body">
            <span className="sc-value">{stats.pendingRequests}</span>
            <span className="sc-label">Pending Tickets</span>
          </div>
        </div>

        <div className="stat-card c-navy" onClick={() => router.push('/admin/users')}>
          <div className="sc-header">
            <span className="sc-icon navy-bg"><Users size={18} /></span>
            <span className="sc-action"><ArrowUpRight size={14} /> Directory</span>
          </div>
          <div className="sc-body">
            <span className="sc-value">{stats.totalClients}</span>
            <span className="sc-label">Registered Clients</span>
          </div>
        </div>

        <div className="stat-card c-green" onClick={() => router.push('/admin/earnings')}>
          <div className="sc-header">
            <span className="sc-icon green-bg"><IndianRupee size={18} /></span>
            <span className="sc-action"><ArrowUpRight size={14} /> Ledger</span>
          </div>
          <div className="sc-body">
            <span className="sc-value">₹{stats.totalEarning.toLocaleString('en-IN')}</span>
            <span className="sc-label">Total Realized Revenue</span>
          </div>
        </div>

        <div className="stat-card c-purple" onClick={() => router.push('/admin/earnings')}>
          <div className="sc-header">
            <span className="sc-icon purple-bg"><TrendingUp size={18} /></span>
            <span className="sc-action"><ArrowUpRight size={14} /> Ledger</span>
          </div>
          <div className="sc-body">
            <span className="sc-value">₹{stats.todayEarning.toLocaleString('en-IN')}</span>
            <span className="sc-label">Today's Revenue</span>
          </div>
        </div>

      </div>

      {/* --- SIDE-BY-SIDE TABLES --- */}
      <div className="tables-grid">
        
        {/* TABLE 1: RECENT LISTINGS */}
        <div className="table-wrapper">
          <div className="table-section-title">
            <h3><Package size={16} /> Latest Inventory (Top 10)</h3>
          </div>
          <div className="admin-table-container">
            <div className="table-header">
              <div className="th-col">Asset Title</div>
              <div className="th-col">Price</div>
              <div className="th-col">Status</div>
            </div>
            
            {loading ? (
              <div className="tr-skel" />
            ) : credentials.length === 0 ? (
              <div className="empty-row">No assets published yet.</div>
            ) : (
              credentials.map(group => (
                <div key={group.title} className="group-wrapper">
                  {/* PARENT ROW */}
                  <div className={`table-row group-row ${expandedGroups[group.title] ? 'expanded' : ''}`} onClick={() => toggleGroup(group.title)}>
                    <div className="td-col td-title group-title">
                      <div style={{display: 'flex', alignItems: 'center', gap: '6px'}}>
                        <button className="expand-btn">
                          {expandedGroups[group.title] ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
                        </button>
                        {group.title}
                        {group.count > 1 && <span style={{fontSize:'9px', background:'#e0e7ff', color:'#3730a3', padding:'2px 6px', borderRadius:'4px', fontWeight:'800'}}>x{group.count}</span>}
                      </div>
                      <span className="td-id" style={{marginLeft: '24px'}}>Base UID: {group.id.split('-')[0].toUpperCase()}</span>
                    </div>
                    <div className="td-col font-mono amount-text">₹{group.price}</div>
                    <div className="td-col">
                      <span className={`status-badge ${group.status === 'available' ? 'bg-green' : 'bg-red'}`}>
                        {group.status}
                      </span>
                    </div>
                  </div>
                  
                  {/* CHILD ROWS (Accordion) */}
                  {expandedGroups[group.title] && (
                    <div className="child-rows-container">
                      {group.items.map((child, idx) => (
                        <div key={child.id} className="child-row">
                          <div className="cr-left">
                            <span className="item-num">#{idx + 1}</span>
                            <span className="cr-uid">UID: {child.id.split('-')[0].toUpperCase()}</span>
                          </div>
                          <div className="cr-status">
                             <span className={`status-badge ${child.status === 'available' ? 'bg-green' : 'bg-red'}`}>{child.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* TABLE 2: RECENTLY SOLD */}
        <div className="table-wrapper">
          <div className="table-section-title">
            <h3><CheckCircle2 size={16} /> Latest Sold Assets (Top 10)</h3>
          </div>
          <div className="admin-table-container">
            <div className="table-header">
              <div className="th-col">Asset Title</div>
              <div className="th-col">Price</div>
              <div className="th-col">Status</div>
            </div>
            
            {loading ? (
              <div className="tr-skel" />
            ) : soldInventory.length === 0 ? (
              <div className="empty-row">No assets sold yet.</div>
            ) : (
              soldInventory.map(item => (
                <div key={item.id} className="table-row">
                  <div className="td-col td-title">
                    <div style={{display: 'flex', alignItems: 'center', gap: '6px'}}>
                      {item.title}
                    </div>
                    <span className="td-id">UID: {item.id.split('-')[0].toUpperCase()}</span>
                  </div>
                  <div className="td-col font-mono amount-text">₹{item.price}</div>
                  <div className="td-col">
                    <span className="status-badge bg-red">SOLD</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      <style jsx>{`
        /* COLORFUL SAAS STAT CARDS */
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-bottom: 36px; }
        
        .stat-card { background: #fff; border-radius: 10px; padding: 20px; cursor: pointer; transition: all 0.2s ease; position: relative; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02), 0 2px 4px -1px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between; border: 1px solid #f1f5f9; }
        .stat-card::before { content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 3px; }
        .stat-card:hover { transform: translateY(-3px); box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05); border-color: #e2e8f0; }
        
        /* Top border accents */
        .stat-card.c-blue::before { background: #0ea5e9; }
        .stat-card.c-teal::before { background: #14b8a6; }
        .stat-card.c-red::before { background: #ef4444; }
        .stat-card.c-navy::before { background: #312e81; }
        .stat-card.c-green::before { background: #10b981; }
        .stat-card.c-purple::before { background: #8b5cf6; }
        
        .sc-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
        .sc-icon { width: 36px; height: 36px; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
        .blue-bg { background: #e0f2fe; color: #0284c7; }
        .teal-bg { background: #ccfbf1; color: #0d9488; }
        .red-bg { background: #fee2e2; color: #dc2626; }
        .navy-bg { background: #e0e7ff; color: #3730a3; }
        .green-bg { background: #dcfce7; color: #059669; }
        .purple-bg { background: #f3e8ff; color: #9333ea; }
        
        .sc-action { display: flex; align-items: center; gap: 2px; font-size: 11px; font-weight: 800; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; transition: color 0.2s; }
        .stat-card:hover .sc-action { color: #0f172a; }

        .sc-body { display: flex; flex-direction: column; gap: 4px; }
        .sc-value { font-size: 28px; font-weight: 900; color: #0f172a; line-height: 1; letter-spacing: -0.02em; }
        .sc-label { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }

        /* SIDE-BY-SIDE TABLES GRID */
        .tables-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        .table-wrapper { min-width: 0; }
        
        .table-section-title { margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid #e2e8f0; }
        .table-section-title h3 { margin: 0; font-size: 14px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; display: flex; align-items: center; gap: 8px; }

        /* TABLE STYLES */
        .admin-table-container { background:#fff; border:1px solid #e2e8f0; border-radius:8px; overflow:hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.02); }
        .table-header { display:grid; grid-template-columns: 2fr 1fr 1fr; gap:16px; padding:12px 20px; background:#f8fafc; border-bottom:1px solid #e2e8f0; font-size:11px; font-weight:800; text-transform:uppercase; color:#64748b; letter-spacing:0.05em; }
        .table-row { display:grid; grid-template-columns: 2fr 1fr 1fr; gap:16px; padding:16px 20px; border-bottom:1px solid #f1f5f9; align-items:center; transition: background 0.2s; }
        .table-row:hover { background: #f8fafc; }
        .table-row:last-child { border-bottom:none; }
        
        .td-col { font-size:13px; color:#0f172a; font-weight:600; }
        .td-title { display:flex; flex-direction:column; gap:4px; }
        .td-id { font-size:10px; color:#94a3b8; font-family:monospace; font-weight: 700; letter-spacing: 0.05em; }
        
        .font-mono { font-family:monospace; }
        .amount-text { color: #059669; font-weight: 800; font-size: 14px; }
        
        .status-badge { font-size:10px; font-weight:800; text-transform:uppercase; padding:4px 8px; border-radius:4px; letter-spacing:0.05em; width: fit-content; }
        .bg-green { background:#dcfce7; color:#059669; border: 1px solid #bbf7d0; }
        .bg-red { background:#fee2e2; color:#dc2626; border: 1px solid #fecaca; }
        
        .tr-skel { height:40px; margin:16px; background:#f1f5f9; border-radius:4px; animation:shimmer 1.5s infinite; }
        .empty-row { padding: 48px; text-align: center; color: #94a3b8; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
        
        @keyframes shimmer { 0%,100%{opacity:1}50%{opacity:0.5} }

        /* RESPONSIVE LAYOUT */
        @media (max-width: 1024px) {
          .tables-grid { grid-template-columns: 1fr; }
        }
        
        @media (max-width: 640px) {
          /* Mobile: 2 Column Stats Grid */
          .stats-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
          .stat-card { padding: 16px; }
          .sc-icon { width: 32px; height: 32px; }
          .sc-icon svg { width: 16px; height: 16px; }
          .sc-action { font-size: 10px; }
          .sc-value { font-size: 22px; }
          .sc-label { font-size: 9px; }
          
          /* Mobile: Adjust Tables */
          .table-header, .table-row { grid-template-columns: 1.5fr 1fr; padding: 12px 16px; }
          .table-header .th-col:nth-child(3), .table-row .td-col:nth-child(3) { display: none; /* Hide status column on ultra small screens */ }
        }
          /* --- ACCORDION LIST STYLES (TABLE 1) --- */
        .group-row { cursor: pointer; border-left: 3px solid transparent; }
        .group-row:hover { border-left-color: #cbd5e1; }
        .group-row.expanded { border-left-color: #000080; background: #f8fafc; }
        .expand-btn { background: none; border: none; padding: 0; color: #64748b; display: flex; align-items: center; cursor: pointer; transition: color 0.2s; }
        .expand-btn:hover { color: #000080; }
        
        .child-rows-container { background: #f1f5f9; border-bottom: 1px solid #e2e8f0; padding: 4px 0; }
        .child-row { display: flex; justify-content: space-between; align-items: center; padding: 8px 16px 8px 44px; border-bottom: 1px dashed #cbd5e1; }
        .child-row:last-child { border-bottom: none; }
        .cr-left { display: flex; align-items: center; gap: 8px; font-family: monospace; font-size: 10px; color: #475569; }
        .item-num { font-weight: 800; color: #94a3b8; background: #e2e8f0; padding: 2px 4px; border-radius: 4px; font-size: 9px; }
        .cr-uid { font-weight: 700; color: #0f172a; }
      `}</style>
    </AdminLayout>
  )
}