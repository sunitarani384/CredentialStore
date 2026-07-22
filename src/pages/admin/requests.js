// src/pages/admin/requests.js
import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import { supabase } from '../../lib/supabase'
import { Ticket, CheckCircle, AlertCircle, Send, X, FolderTree, Package, ShoppingCart, Lock } from 'lucide-react'

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Modals State
  const [selectedReq, setSelectedReq] = useState(null)
  const [viewCredential, setViewCredential] = useState(null)
  
  // Resolution State
  const [resStatus, setResStatus] = useState('fixed')
  const [resMessage, setResMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // NEW: Premium Toast State
  const [toast, setToast] = useState(null)
  const showToast = (type, msg) => {
    setToast({ type, msg })
    setTimeout(() => setToast(null), 4000)
  }

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    setLoading(true)
    try {
      // Adjusted query to pull complete credential details
      const { data, error } = await supabase
        .from('support_requests')
        .select(`
          *,
          custom_users ( email ),
          credentials ( * )
        `)
        .order('created_at', { ascending: false })

      if (error) throw error
      setRequests(data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleResolve = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await fetch('/api/admin/update-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: selectedReq.id,
          status: resStatus,
          adminMessage: resMessage
        })
      })

      if (!res.ok) throw new Error('Failed to update.')
      
      setSelectedReq(null)
      setResMessage('')
      fetchRequests() 
      showToast('success', 'Ticket updated successfully.')
    } catch (err) {
      showToast('error', err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminLayout title="Support Desk">
      <div className="admin-page-wrapper">
        
        {/* PREMIUM TOAST UI */}
        {toast && (
          <div className={`premium-toast ${toast.type}`}>
            {toast.type === 'success' ? <CheckCircle size={16}/> : <AlertCircle size={16}/>}
            {toast.msg}
          </div>
        )}

        <header className="admin-header">
          <div className="title-block">
            <Ticket size={24} color="#dc2626" />
            <h1>Support Desk</h1>
          </div>
          <p>Resolve client asset issues, view ledger credentials, and push status notifications.</p>
        </header>

        <main className="table-container">
          {loading ? (
            <div className="sys-loading">Loading support tickets...</div>
          ) : requests.length === 0 ? (
            <div className="empty-state">No support tickets found.</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Client</th>
                  <th>Asset Issue (Click for Details)</th>
                  <th>Current Tokens</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(req => (
                  <tr key={req.id}>
                    <td className="sub-text">{new Date(req.created_at).toLocaleDateString()}</td>
                    <td className="fw-bold">{req.custom_users?.email}</td>
                    
                    {/* NEW: Clickable Title and User Message */}
                    <td>
                      <button className="asset-link" onClick={() => setViewCredential(req.credentials)}>
                        {req.credentials?.title}
                      </button>
                      {req.user_message && (
                        <div className="user-msg-hint">"{req.user_message}"</div>
                      )}
                    </td>

                    <td>
                      <div className="token-hint">
                        ID: {req.credentials?.username} <br/>
                        Key: {req.credentials?.password}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${req.status}`}>{req.status}</span>
                    </td>
                    <td>
                      <button className="action-btn" onClick={() => { setSelectedReq(req); setResStatus('fixed') }}>
                        Update Ticket
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </main>
      </div>

      {/* --- CREDENTIAL DETAILS MODAL --- */}
      {viewCredential && (
        <div className="modal-overlay" onClick={() => setViewCredential(null)}>
          <div className="cred-card sold" onClick={e => e.stopPropagation()}>
            <button className="cred-close-btn" onClick={() => setViewCredential(null)}><X size={16}/></button>
            <div className="cc-header">
              <div className="cc-header-text">
                <span className="cc-category">
                  <FolderTree size={10} /> Asset Database Entry
                </span>
                <h3 className="cc-title">{viewCredential.title}</h3>
                <span className="cred-uid">UID: {viewCredential.id.split('-')[0].toUpperCase()}</span>
              </div>
              <span className="cc-badge bg-red">Sold</span>
            </div>
            
            <div className="cc-body">
              <div className="cc-category-stats">
                <div className="stat-highlight sold-stat">
                  <CheckCircle size={12} />
                  <span>Purchased Asset</span>
                </div>
              </div>
              <div className="cc-sold-msg">
                <Lock size={14} /> Owner UID: {viewCredential.buyer_id?.split('-')[0].toUpperCase()}
              </div>
            </div>

            <div className="cc-footer">
              <div className="cc-price">₹{viewCredential.price}</div>
              <div className="cc-action-mock">
                <ShoppingCart size={14} /> Secured Asset
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- RESOLUTION MODAL --- */}
      {selectedReq && (
        <div className="modal-overlay" onClick={() => setSelectedReq(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Resolve Ticket</h2>
              <button className="close-btn" onClick={() => setSelectedReq(null)}><X size={20}/></button>
            </div>
            
            <form onSubmit={handleResolve} className="resolve-form">
              
              {/* Show the client's message so the admin can read it while resolving */}
              <div className="client-msg-box">
                <label>Client's Issue Description:</label>
                <p>{selectedReq.user_message || 'No additional message provided.'}</p>
              </div>

              <div className="form-group">
                <label>Resolution Status</label>
                <div className="radio-group">
                  <label className={`radio-label ${resStatus === 'fixed' ? 'active-green' : ''}`}>
                    <input type="radio" checked={resStatus === 'fixed'} onChange={() => setResStatus('fixed')} />
                    <CheckCircle size={16}/> Marked as Fixed
                  </label>
                  <label className={`radio-label ${resStatus === 'unfixed' ? 'active-red' : ''}`}>
                    <input type="radio" checked={resStatus === 'unfixed'} onChange={() => setResStatus('unfixed')} />
                    <AlertCircle size={16}/> Unfixable / Refund
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label>Message to Client (Optional)</label>
                <textarea 
                  rows="4" 
                  placeholder="e.g., We have updated your credential token. Please try logging in again."
                  value={resMessage}
                  onChange={(e) => setResMessage(e.target.value)}
                ></textarea>
              </div>

              <div className="form-actions">
                <button type="submit" disabled={submitting} className="submit-btn">
                  {submitting ? 'Updating...' : <><Send size={14}/> Push Update</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        /* PREMIUM TOAST */
        .premium-toast { position: fixed; top: 24px; right: 24px; z-index: 9999; display: flex; align-items: center; gap: 8px; padding: 12px 20px; border-radius: 8px; font-size: 13px; font-weight: 700; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        .premium-toast.success { background: #059669; color: #fff; }
        .premium-toast.error { background: #dc2626; color: #fff; }
        @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }

        .admin-page-wrapper { min-height: calc(100vh - 200px); padding: 48px 24px; max-width: 1200px; margin: 0 auto; }
        .admin-header { margin-bottom: 32px; border-bottom: 1px solid #cbd5e1; padding-bottom: 24px; }
        .title-block { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
        .title-block h1 { margin: 0; font-size: 24px; font-weight: 900; color: #0f172a; text-transform: uppercase; letter-spacing: -0.02em; }
        .admin-header p { margin: 0; font-size: 13px; color: #64748b; font-weight: 500; }

        .table-container { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); }
        .data-table { width: 100%; border-collapse: collapse; text-align: left; }
        .data-table th { padding: 12px 24px; background: #f8fafc; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; }
        .data-table td { padding: 16px 24px; border-bottom: 1px solid #f1f5f9; font-size: 13px; vertical-align: middle; }
        .fw-bold { font-weight: 700; color: #0f172a; }
        .sub-text { font-size: 12px; color: #64748b; }
        
        .asset-link { background: none; border: none; padding: 0; font-size: 13px; font-weight: 700; color: #000080; cursor: pointer; text-align: left; transition: color 0.2s; }
        .asset-link:hover { color: #36baad; text-decoration: underline; }
        .user-msg-hint { margin-top: 6px; font-size: 11px; color: #64748b; font-style: italic; background: #f8fafc; padding: 6px; border-radius: 4px; border-left: 2px solid #cbd5e1; }
        
        .token-hint { font-family: monospace; font-size: 11px; background: #f1f5f9; padding: 6px; border-radius: 4px; color: #475569; }
        
        .badge { padding: 4px 8px; border-radius: 4px; font-size: 10px; font-weight: 800; text-transform: uppercase; }
        .badge.pending { background: #fef9c3; color: #854d0e; }
        .badge.fixed { background: #dcfce7; color: #065f46; }
        .badge.unfixed { background: #fee2e2; color: #991b1b; }

        .action-btn { background: #000080; color: #fff; border: none; padding: 6px 12px; font-size: 11px; font-weight: 700; border-radius: 4px; cursor: pointer; text-transform: uppercase; transition: background 0.2s; }
        .action-btn:hover { background: #36baad; }

        /* MODALS OVERLAY */
        .modal-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(15, 23, 42, 0.7); backdrop-filter: blur(4px); z-index: 100; display: flex; align-items: center; justify-content: center; padding: 24px; }
        
        /* CREDENTIAL CARD MODAL (Reusing store styles) */
        .cred-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; display: flex; flex-direction: column; overflow: hidden; width: 100%; max-width: 400px; position: relative; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1); }
        .cred-card.sold { background: #f8fafc; }
        .cred-close-btn { position: absolute; top: 12px; right: 12px; background: #f1f5f9; border: none; border-radius: 50%; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #64748b; }
        .cred-close-btn:hover { background: #e2e8f0; color: #0f172a; }
        .cc-header { display: flex; align-items: flex-start; justify-content: space-between; padding: 24px; border-bottom: 1px solid #f1f5f9; }
        .cc-header-text { display: flex; flex-direction: column; gap: 6px; padding-right: 20px; }
        .cc-category { display: flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
        .cc-title { font-size: 18px; font-weight: 800; color: #0f172a; margin: 0; line-height: 1.2; }
        .cred-uid { font-size: 11px; font-family: monospace; font-weight: 700; color: #94a3b8; }
        .cc-badge { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; padding: 4px 8px; border-radius: 4px; height: fit-content; }
        .bg-red { background: #fee2e2; color: #dc2626; }
        .cc-body { padding: 24px; flex: 1; display: flex; flex-direction: column; gap: 12px; }
        .cc-category-stats { display: flex; align-items: center; gap: 8px; }
        .stat-highlight { display: flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 800; padding: 6px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.05em; }
        .sold-stat { color: #dc2626; background: #fee2e2; border: 1px solid #fecaca; }
        .cc-sold-msg { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #64748b; font-family: monospace; font-weight: 600; margin-top: 8px; }
        .cc-footer { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px; background: #e2e8f0; border-top: 1px solid #cbd5e1; }
        .cc-price { font-size: 20px; font-weight: 900; color: #000080; }
        .cc-action-mock { display: flex; align-items: center; gap: 6px; background: #94a3b8; color: #fff; padding: 8px 16px; font-size: 12px; font-weight: 700; border-radius: 5px; cursor: not-allowed; text-transform: uppercase; }

        /* TICKET RESOLUTION MODAL */
        .modal-content { background: #fff; width: 100%; max-width: 500px; border-radius: 12px; overflow: hidden; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1); }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #e2e8f0; background: #f8fafc; }
        .modal-header h2 { margin: 0; font-size: 16px; font-weight: 800; color: #0f172a; text-transform: uppercase; }
        .close-btn { background: none; border: none; cursor: pointer; color: #64748b; }
        
        .resolve-form { padding: 24px; display: flex; flex-direction: column; gap: 20px; }
        .client-msg-box { background: #f8fafc; padding: 12px 16px; border-radius: 6px; border: 1px solid #e2e8f0; }
        .client-msg-box label { font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 4px; }
        .client-msg-box p { margin: 0; font-size: 13px; color: #0f172a; font-style: italic; }

        .form-group label { font-size: 11px; font-weight: 800; color: #64748b; text-transform: uppercase; margin-bottom: 8px; display: block; }
        
        .radio-group { display: flex; gap: 12px; }
        .radio-label { flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid #cbd5e1; padding: 12px; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: 700; color: #64748b; transition: all 0.2s; }
        .radio-label input { display: none; }
        .radio-label.active-green { border-color: #10b981; background: #dcfce7; color: #065f46; }
        .radio-label.active-red { border-color: #ef4444; background: #fee2e2; color: #991b1b; }

        textarea { width: 100%; box-sizing: border-box; padding: 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; font-family: inherit; resize: vertical; outline: none; }
        textarea:focus { border-color: #000080; }

        .form-actions { display: flex; justify-content: flex-end; margin-top: 8px; }
        .submit-btn { display: flex; align-items: center; gap: 8px; background: #000080; color: #fff; border: none; padding: 12px 24px; font-size: 12px; font-weight: 700; border-radius: 6px; cursor: pointer; text-transform: uppercase; }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
      `}</style>
    </AdminLayout>
  )
}