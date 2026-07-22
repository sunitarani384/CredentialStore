// src/pages/dashboard/index.js
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import { Copy, CheckCircle, Shield, Wallet, Plus, CreditCard, ArrowRight, Clock, AlertCircle } from 'lucide-react'
import Layout from '../../components/Layout'

// Import the new components
import DashboardSidebar from '../../components/DashboardSidebar'
import EditProfile from '../../components/EditProfile'
import TransactionHistory from '../../components/TransactionHistory'
import MyCredentials from '../../components/MyCredentials'

export default function Dashboard() {
  const router = useRouter()
  
  // State
  const [toast, setToast] = useState(null)
  const showToast = (type, msg) => {
    setToast({ type, msg })
    setTimeout(() => setToast(null), 4000)
  }

  const [activeTab, setActiveTab] = useState('overview')
  const [user, setUser] = useState(null)
  const [purchases, setPurchases] = useState([])
  const [walletBalance, setWalletBalance] = useState(0)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(null)
  const [rechargeAmount, setRechargeAmount] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  // 1. Initial Authentication & Data Fetch
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await fetch('/api/user/profile') 
        
        if (res.status === 401 || res.status === 403 || res.status === 404) {
          router.push('/login?returnUrl=/dashboard')
          return
        }

        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new TypeError("Oops, we haven't got JSON!");
        }

        const data = await res.json()
        
        setUser(data.user || { email: 'client@corporate.com', id: 'usr_89234' })
        setWalletBalance(data.walletBalance || 0)
        setPurchases(data.purchases || [])
      } catch (error) {
        console.error('Failed to load dashboard:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [router])

  // 2. Razorpay Script Loader
  useEffect(() => {
    const loadRazorpay = () => {
      if (document.getElementById('razorpay-script')) return
      const script = document.createElement('script')
      script.id = 'razorpay-script'
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.async = true
      document.body.appendChild(script)
    }
    loadRazorpay()
  }, [])

  // 3. Wallet Recharge Handler
  // 3. Wallet Recharge Handler
  const handleRecharge = async (e) => {
    e.preventDefault()
    const amount = parseFloat(rechargeAmount)
    if (!amount || amount < 100) return showToast('error', 'Minimum recharge is ₹100')

    setIsProcessing(true)

    try {
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_mock_key', 
        amount: amount * 100, // Amount in paise
        currency: 'INR',
        name: 'CredentialStore',
        description: 'Wallet Recharge',
        handler: async function (response) {
          try {
            const res = await fetch('/api/wallet/recharge', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                amount: amount,
                razorpay_payment_id: response.razorpay_payment_id
              })
            })

            if (!res.ok) {
              const errorData = await res.json()
              throw new Error(errorData.message || 'Failed to update database')
            }

            const data = await res.json()

            // Update UI with the confirmed new balance from the database
            setWalletBalance(data.newBalance)
            setRechargeAmount('')
            showToast('success', 'Wallet recharged successfully.')
            
          } catch (err) {
            console.error('Database update failed:', err)
            showToast('error', 'Payment captured but database update failed. Please contact support.')
          }
        },
        prefill: {
          email: user?.email,
        },
        theme: {
          color: '#000080'
        }
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', function (response) {
        showToast('error', 'Payment failed: ' + response.error.description)
      })
      rzp.open()

    } catch (error) {
      console.error('Recharge error:', error)
      showToast('error', 'Unable to initiate payment system.')
    } finally {
      setIsProcessing(false)
    }
  }

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  if (loading || !user) {
    return (
      <Layout>
        <div className="dashboard-wrapper">
          <div className="dash-header">
            <div>
              <div className="skel-text" style={{ width: '250px', height: '28px', marginBottom: '8px' }}></div>
              <div className="skel-text" style={{ width: '180px', height: '16px' }}></div>
            </div>
            <div className="skel-text" style={{ width: '150px', height: '24px', borderRadius: '4px' }}></div>
          </div>
          <div className="dash-grid">
            <aside className="dash-sidebar">
              <div className="skel-widget"></div>
            </aside>
            <main className="dash-main">
              <div className="inventory-header">
                <div className="skel-text" style={{ width: '150px', height: '20px' }}></div>
              </div>
              <div className="inventory-list">
                {[1, 2, 3].map(i => <div key={i} className="skel-row"></div>)}
              </div>
            </main>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title="Client Workspace">
      <Head>
        <title>Workspace | CredentialStore</title>
      </Head>

      <div className="dashboard-wrapper">

        {/* PREMIUM TOAST UI */}
        {toast && (
          <div className={`premium-toast ${toast.type}`}>
            {toast.type === 'success' ? <CheckCircle size={16}/> : <AlertCircle size={16}/>}
            {toast.msg}
          </div>
        )}

        <div className="dash-header">
          <div>
            <h1 className="dash-title">Client Workspace</h1>
            <div className="user-email">Session Active: {user.email}</div>
          </div>
          <div className="sys-status">
            <Shield size={14} /> 256-Bit Encrypted Session
          </div>
        </div>

        {/* Master Grid for Navigation + Content */}
        <div className="master-layout">
          
          <DashboardSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

          <div className="tab-content-area">
            
            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="dash-grid">
                
                <aside className="dash-sidebar">
                  <div className="widget wallet-widget">
                    <div className="widget-header">
                      <span className="wh-title"><Wallet size={14}/> Corporate Wallet</span>
                    </div>
                    
                    <div className="wallet-balance">
                      <span className="currency">₹</span>
                      <span className="amount">{walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>

                    <form onSubmit={handleRecharge} className="recharge-form">
                      <div className="recharge-input-wrap">
                        <span className="rupee-symbol">₹</span>
                        <input 
                          type="number" min="100" step="1"
                          placeholder="Enter Amount" 
                          value={rechargeAmount}
                          onChange={(e) => setRechargeAmount(e.target.value)}
                          disabled={isProcessing}
                        />
                      </div>
                      <button type="submit" disabled={isProcessing || !rechargeAmount} className="recharge-btn">
                        {isProcessing ? 'Processing...' : <><Plus size={14}/> Add Funds</>}
                      </button>
                    </form>
                    
                    <div className="wallet-meta">
                      <CreditCard size={12}/> Secured by Razorpay
                    </div>
                  </div>
                </aside>

                <main className="dash-main">
                  <div className="inventory-header">
                    <h2>Recent Acquisitions</h2>
                    <span className="asset-count">{purchases.length} Items</span>
                  </div>

                  <div className="inventory-list">
                    {purchases.length === 0 ? (
                      <div className="empty-state">
                        <div className="es-icon"><Clock size={32} /></div>
                        <h3>No active assets found</h3>
                        <p>Your inventory is currently empty. Visit the storefront to acquire credentials.</p>
                        <button onClick={() => router.push('/storefront')} className="goto-store-btn">
                          Browse Directory <ArrowRight size={14} />
                        </button>
                      </div>
                    ) : (
                      purchases.slice(0, 5).map(item => (
                        <div key={item.id} className="asset-row">
                          <div className="asset-info">
                            <span className="asset-id">UID: {item.id.split('-')[0].toUpperCase()}</span>
                            <h3>{item.title}</h3>
                          </div>
                          
                          <div className="asset-creds">
                            <div className="cred-box">
                              <span className="cred-label">Identifier</span>
                              <div className="cred-value">
                                <code>{item.username}</code>
                                <button onClick={() => copyToClipboard(item.username, `user-${item.id}`)} className="copy-btn">
                                  {copied === `user-${item.id}` ? <CheckCircle size={14} color="#059669"/> : <Copy size={14}/>}
                                </button>
                              </div>
                            </div>
                            <div className="cred-box">
                              <span className="cred-label">Access Key</span>
                              <div className="cred-value">
                                <code>{item.password}</code>
                                <button onClick={() => copyToClipboard(item.password, `pass-${item.id}`)} className="copy-btn">
                                  {copied === `pass-${item.id}` ? <CheckCircle size={14} color="#059669"/> : <Copy size={14}/>}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  {purchases.length > 5 && (
                    <button className="view-all-btn" onClick={() => setActiveTab('transactions')}>
                      View Full History <ArrowRight size={14} />
                    </button>
                  )}
                </main>
              </div>
            )}

            {/* TAB 2: EDIT PROFILE */}
            {activeTab === 'profile' && <EditProfile user={user} />}

            {/* TAB 3: TRANSACTION HISTORY */}
            {activeTab === 'transactions' && <TransactionHistory userId={user.id} />}

            {/* TAB 4: MY CREDENTIALS & SUPPORT */}
            {activeTab === 'credentials' && <MyCredentials userId={user.id} />}

          </div>
        </div>
      </div>

      <style jsx>{`
        /* PREMIUM TOAST */
        .premium-toast { position: fixed; top: 24px; right: 24px; z-index: 9999; display: flex; align-items: center; gap: 8px; padding: 12px 20px; border-radius: 8px; font-size: 13px; font-weight: 700; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        .premium-toast.success { background: #059669; color: #fff; }
        .premium-toast.error { background: #dc2626; color: #fff; }
        @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }

        /* GLOBAL LAYOUT */
        .dashboard-wrapper { min-height: calc(100vh - 200px); padding: 48px 24px; max-width: 1200px; margin: 0 auto; }
        .master-layout { display: grid; grid-template-columns: 220px 1fr; gap: 40px; align-items: start; }
        .tab-content-area { min-width: 0; }
        
        .sys-loading { height:50vh; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:16px; color:#64748b; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.1em; }
        .loader-line { width:120px; height:2px; background:#e2e8f0; position:relative; overflow:hidden; }
        .loader-line::after { content:''; position:absolute; left:0; top:0; height:100%; width:40%; background:#000080; animation:slide 1s ease-in-out infinite alternate; }
        @keyframes slide { 0% { left:-40%; } 100% { left:100%; } }

        .dash-header { display:flex; justify-content:space-between; align-items:flex-end; border-bottom:1px solid #cbd5e1; padding-bottom:20px; margin-bottom:32px; }
        .dash-title { margin:0 0 4px; font-size:24px; font-weight:900; color:#0f172a; letter-spacing:-0.02em; text-transform:uppercase; }
        .user-email { font-size:13px; color:#64748b; font-weight:600; font-family:monospace; }
        .sys-status { display:flex; align-items:center; gap:6px; font-size:11px; font-weight:800; color:#059669; text-transform:uppercase; letter-spacing:0.05em; background:#dcfce7; padding:6px 10px; border-radius:4px; }

        .dash-grid { display:grid; grid-template-columns:300px 1fr; gap:32px; align-items:start; }

        /* WIDGETS & WALLET */
        .widget { background:#fff; border:1px solid #e2e8f0; border-radius:8px; box-shadow:0 4px 6px -1px rgba(0,0,0,0.02); overflow:hidden; }
        .widget-header { padding:16px 20px; background:#f8fafc; border-bottom:1px solid #e2e8f0; }
        .wh-title { display:flex; align-items:center; gap:8px; font-size:12px; font-weight:800; text-transform:uppercase; color:#0f172a; letter-spacing:0.05em; }
        
        .wallet-widget { padding:0; }
        .wallet-balance { padding:32px 20px; text-align:center; background:linear-gradient(180deg, #fff 0%, #f8fafc 100%); }
        .currency { font-size:18px; font-weight:700; color:#64748b; vertical-align:top; margin-right:4px; }
        .amount { font-size:36px; font-weight:900; color:#000080; letter-spacing:-0.03em; }

        .recharge-form { padding:20px; border-top:1px solid #e2e8f0; display:flex; flex-direction:column; gap:12px; }
        .recharge-input-wrap { position:relative; }
        .rupee-symbol { position:absolute; left:12px; top:50%; transform:translateY(-50%); color:#94a3b8; font-weight:700; font-size:14px; }
        .recharge-input-wrap input { width:100%; box-sizing:border-box; padding:12px 12px 12px 28px; border:1px solid #cbd5e1; border-radius:4px; font-size:16px; font-weight:700; color:#0f172a; outline:none; transition:border-color 0.2s; }
        .recharge-input-wrap input:focus { border-color:#000080; }
        .recharge-btn { display:flex; align-items:center; justify-content:center; gap:8px; width:100%; padding:12px; background:#000080; color:#fff; border:none; border-radius:4px; font-size:13px; font-weight:700; cursor:pointer; transition:background 0.2s; text-transform:uppercase; letter-spacing:0.05em; }
        .recharge-btn:hover:not(:disabled) { background:#36baad; }
        .recharge-btn:disabled { opacity:0.6; cursor:not-allowed; }
        
        .wallet-meta { display:flex; align-items:center; justify-content:center; gap:6px; padding:12px; background:#f1f5f9; font-size:10px; font-weight:700; color:#64748b; text-transform:uppercase; letter-spacing:0.05em; }

        /* INVENTORY LIST */
        .inventory-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:16px; }
        .inventory-header h2 { margin:0; font-size:16px; font-weight:800; color:#0f172a; text-transform:uppercase; letter-spacing:0.05em; }
        .asset-count { background:#e2e8f0; color:#475569; padding:4px 10px; border-radius:12px; font-size:11px; font-weight:800; letter-spacing:0.05em; }

        .inventory-list { display:flex; flex-direction:column; gap:16px; }
        .asset-row { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:24px; background:#fff; border:1px solid #e2e8f0; padding:20px 24px; border-radius:8px; transition:border-color 0.2s; }
        .asset-row:hover { border-color:#cbd5e1; box-shadow:0 4px 6px -1px rgba(0,0,0,0.02); }
        
        .asset-info { display:flex; flex-direction:column; gap:4px; min-width:200px; }
        .asset-id { font-size:10px; font-family:monospace; font-weight:800; color:#94a3b8; letter-spacing:0.05em; }
        .asset-info h3 { margin:0; font-size:15px; font-weight:700; color:#0f172a; }
        
        .asset-creds { display:flex; gap:16px; flex:1; min-width:320px; }
        .cred-box { flex:1; display:flex; flex-direction:column; gap:6px; }
        .cred-label { font-size:10px; font-weight:800; text-transform:uppercase; color:#64748b; letter-spacing:0.05em; }
        .cred-value { display:flex; align-items:center; justify-content:space-between; background:#f8fafc; border:1px solid #e2e8f0; padding:10px 12px; border-radius:4px; }
        .cred-value code { font-size:13px; color:#0f172a; font-family:monospace; font-weight:600; }
        .copy-btn { background:none; border:none; cursor:pointer; color:#94a3b8; display:flex; align-items:center; padding:0; transition:color 0.2s; }
        .copy-btn:hover { color:#000080; }
        
        /* EMPTY STATE */
        .empty-state { text-align:center; padding:64px 24px; background:#fff; border:1px dashed #cbd5e1; border-radius:8px; display:flex; flex-direction:column; align-items:center; }
        .es-icon { color:#94a3b8; margin-bottom:16px; }
        .empty-state h3 { margin:0 0 8px; font-size:16px; font-weight:800; color:#0f172a; }
        .empty-state p { margin:0 0 24px; font-size:13px; color:#64748b; max-width:300px; line-height:1.5; }
        .goto-store-btn, .view-all-btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; background:#f8fafc; color:#0f172a; border:1px solid #cbd5e1; padding:10px 20px; font-size:13px; font-weight:700; border-radius:4px; cursor:pointer; transition:all 0.2s; }
        .goto-store-btn:hover, .view-all-btn:hover { background:#0f172a; color:#fff; border-color:#0f172a; }
        .view-all-btn { width: 100%; margin-top: 16px; }

        /* SKELETONS */
        .skel-text { background: #e2e8f0; border-radius: 4px; animation: pulse 1.5s infinite; }
        .skel-widget { height: 320px; background: #e2e8f0; border-radius: 8px; animation: pulse 1.5s infinite; }
        .skel-row { height: 110px; background: #e2e8f0; border-radius: 8px; margin-bottom: 16px; animation: pulse 1.5s infinite; }
        @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }

        /* RESPONSIVE */
        @media (max-width: 1024px) {
          .master-layout { grid-template-columns: 1fr; }
          .dash-grid { grid-template-columns:1fr; }
        }
        @media (max-width: 640px) {
          .asset-creds { flex-direction:column; min-width:100%; }
          .dash-header { flex-direction:column; align-items:flex-start; gap:16px; }
        }
      `}</style>
    </Layout>
  )
}