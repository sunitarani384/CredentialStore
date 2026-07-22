// src/components/MyCredentials.js
import { useState, useEffect } from 'react'
import { Copy, CheckCircle, ShieldAlert, Clock, MessageSquare, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function MyCredentials({ userId }) {
  const [credentials, setCredentials] = useState([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(null)
  
  // New state for the reporting form
  const [reportingId, setReportingId] = useState(null)
  const [userMessage, setUserMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // NEW: Premium Toast State
  const [toast, setToast] = useState(null)
  const showToast = (type, msg) => {
    setToast({ type, msg })
    setTimeout(() => setToast(null), 4000)
  }

  useEffect(() => {
    fetchCredentials()
  }, [userId])

  const fetchCredentials = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('credentials')
        .select('*, support_requests(*)')
        .eq('buyer_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setCredentials(data || [])
    } catch (err) {
      console.error('Error fetching credentials:', err)
    } finally {
      setLoading(false)
    }
  }

  const initiateReport = (id) => {
    setReportingId(id)
    setUserMessage('')
  }

  const confirmReport = async (credId) => {
    setIsSubmitting(true)
    try {
      const res = await fetch('/api/support/raise-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credentialId: credId, userMessage: userMessage })
      })
      
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      
      showToast('success', 'Issue reported to Admin. We will resolve this shortly.')
      setReportingId(null)
      fetchCredentials() 
    } catch (err) {
      showToast('error', err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="tab-panel">
      
      {/* PREMIUM TOAST UI */}
      {toast && (
        <div className={`premium-toast ${toast.type}`}>
          {toast.type === 'success' ? <CheckCircle size={16}/> : <AlertCircle size={16}/>}
          {toast.msg}
        </div>
      )}

      <div className="panel-header">
        <h2>My Asset Vault</h2>
        <p>Access your purchased credentials. Report issues if a token requires a manual reset.</p>
      </div>

      <div className="panel-body">
        {loading ? (
          <div className="sys-loading">Decrypting vault contents...</div>
        ) : credentials.length === 0 ? (
          <div className="empty-state">No active credentials found.</div>
        ) : (
          <div className="cred-list">
            {credentials.map(item => {
              const latestReq = item.support_requests?.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]

              return (
                <div key={item.id} className="cred-card">
                  <div className="cred-header">
                    <div>
                      <span className="cred-id">UID: {item.id.split('-')[0].toUpperCase()}</span>
                      <h3>{item.title}</h3>
                    </div>
                    
                    {/* Updated Action Area with Message Box */}
                    <div className="action-area">
                      {!latestReq || latestReq.status === 'fixed' || latestReq.status === 'unfixed' ? (
                        reportingId === item.id ? (
                          <div className="report-form">
                            <textarea 
                              value={userMessage} 
                              onChange={(e) => setUserMessage(e.target.value)} 
                              placeholder="Optional: Describe the issue (e.g. Password incorrect)..." 
                              rows="2" 
                              disabled={isSubmitting}
                            />
                            <div className="report-actions">
                              <button onClick={() => setReportingId(null)} className="cancel-btn" disabled={isSubmitting}>Cancel</button>
                              <button onClick={() => confirmReport(item.id)} className="submit-btn" disabled={isSubmitting}>
                                {isSubmitting ? 'Sending...' : 'Submit Report'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button className="report-btn" onClick={() => initiateReport(item.id)}>
                            <ShieldAlert size={14}/> Report Issue
                          </button>
                        )
                      ) : (
                        <span className="status-badge pending"><Clock size={12}/> Pending Fix</span>
                      )}
                    </div>
                  </div>

                  {latestReq && (
                    <div className={`support-reply ${latestReq.status}`}>
                      <div className="sr-title">
                        {latestReq.status === 'pending' && <><Clock size={14}/> Ticket Open - Awaiting Admin</>}
                        {latestReq.status === 'fixed' && <><CheckCircle size={14}/> Ticket Resolved</>}
                        {latestReq.status === 'unfixed' && <><AlertCircle size={14}/> Ticket Closed - Unfixed</>}
                      </div>
                      {latestReq.admin_message && (
                        <div className="sr-msg"><MessageSquare size={12}/> {latestReq.admin_message}</div>
                      )}
                    </div>
                  )}

                  <div className="cred-data-grid">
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
              )
            })}
          </div>
        )}
      </div>

      <style jsx>{`
        /* PREMIUM TOAST */
        .premium-toast { position: fixed; top: 24px; right: 24px; z-index: 9999; display: flex; align-items: center; gap: 8px; padding: 12px 20px; border-radius: 8px; font-size: 13px; font-weight: 700; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        .premium-toast.success { background: #059669; color: #fff; }
        .premium-toast.error { background: #dc2626; color: #fff; }
        @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }

        .tab-panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); }
        .panel-header { padding: 24px; border-bottom: 1px solid #e2e8f0; background: #f8fafc; }
        .panel-header h2 { margin: 0 0 4px; font-size: 16px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; }
        .panel-header p { margin: 0; font-size: 12px; color: #64748b; }
        .panel-body { padding: 24px; }

        .cred-list { display: flex; flex-direction: column; gap: 24px; }
        .cred-card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; background: #fff; }
        
        .cred-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
        .cred-id { font-size: 10px; font-family: monospace; font-weight: 800; color: #94a3b8; }
        .cred-header h3 { margin: 4px 0 0; font-size: 16px; font-weight: 800; color: #0f172a; }

        .action-area { display: flex; flex-direction: column; align-items: flex-end; }
        .report-btn { display: flex; align-items: center; gap: 6px; background: #fff; border: 1px solid #fecaca; color: #dc2626; padding: 6px 12px; font-size: 11px; font-weight: 700; border-radius: 4px; cursor: pointer; text-transform: uppercase; transition: all 0.2s; }
        .report-btn:hover { background: #fee2e2; }

        .report-form { display: flex; flex-direction: column; gap: 8px; min-width: 250px; }
        .report-form textarea { width: 100%; box-sizing: border-box; padding: 8px; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 12px; font-family: inherit; resize: vertical; outline: none; }
        .report-form textarea:focus { border-color: #000080; }
        .report-actions { display: flex; gap: 8px; justify-content: flex-end; }
        .report-actions button { padding: 6px 12px; font-size: 11px; font-weight: 700; border-radius: 4px; cursor: pointer; text-transform: uppercase; border: none; }
        .cancel-btn { background: #f1f5f9; color: #64748b; }
        .submit-btn { background: #dc2626; color: #fff; }
        .submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .status-badge { display: flex; align-items: center; gap: 6px; padding: 6px 12px; font-size: 11px; font-weight: 800; border-radius: 4px; text-transform: uppercase; }
        .status-badge.pending { background: #fef9c3; color: #854d0e; }

        .support-reply { margin-bottom: 20px; padding: 12px 16px; border-radius: 6px; border-left: 4px solid transparent; font-size: 12px; }
        .support-reply.pending { background: #fef9c3; border-left-color: #eab308; color: #854d0e; }
        .support-reply.fixed { background: #dcfce7; border-left-color: #10b981; color: #065f46; }
        .support-reply.unfixed { background: #fee2e2; border-left-color: #ef4444; color: #991b1b; }
        .sr-title { font-weight: 800; display: flex; align-items: center; gap: 8px; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.05em; }
        .sr-msg { display: flex; align-items: flex-start; gap: 8px; font-weight: 500; opacity: 0.9; }

        .cred-data-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .cred-box { display: flex; flex-direction: column; gap: 6px; }
        .cred-label { font-size: 10px; font-weight: 800; text-transform: uppercase; color: #64748b; letter-spacing: 0.05em; }
        .cred-value { display: flex; align-items: center; justify-content: space-between; background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px 16px; border-radius: 6px; }
        .cred-value code { font-size: 14px; color: #0f172a; font-family: monospace; font-weight: 700; }
        .copy-btn { background: none; border: none; cursor: pointer; color: #94a3b8; transition: color 0.2s; padding: 0; }
        .copy-btn:hover { color: #000080; }

        .sys-loading, .empty-state { text-align: center; padding: 48px; color: #64748b; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
        
        @media (max-width: 640px) {
          .cred-data-grid { grid-template-columns: 1fr; }
          .cred-header { flex-direction: column; gap: 12px; }
          .action-area { align-items: flex-start; }
        }
      `}</style>
    </div>
  )
}