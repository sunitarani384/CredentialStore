// src/components/AdminUserList.js
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Search, X, User, Mail, Wallet, Calendar, ReceiptText, Shield, MapPin } from 'lucide-react'

export default function AdminUserList() {
  const [users, setUsers] = useState([])
  const [filteredUsers, setFilteredUsers] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)

  // Modal State
  const [selectedUser, setSelectedUser] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [modalLoading, setModalLoading] = useState(false)

  // 1. Fetch All Users on Mount
  useEffect(() => {
    async function fetchUsers() {
      setLoading(true)
      try {
        const { data, error } = await supabase
          .from('custom_users')
          .select('*')
          .order('created_at', { ascending: false })

        if (error) throw error
        setUsers(data || [])
        setFilteredUsers(data || [])
      } catch (err) {
        console.error('Failed to fetch users:', err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchUsers()
  }, [])

  // 2. Handle Search Filtering
  useEffect(() => {
    const lowerQuery = searchQuery.toLowerCase()
    const filtered = users.filter(u => 
      (u.email && u.email.toLowerCase().includes(lowerQuery)) ||
      (u.full_name && u.full_name.toLowerCase().includes(lowerQuery)) ||
      (u.id && u.id.toLowerCase().includes(lowerQuery))
    )
    setFilteredUsers(filtered)
  }, [searchQuery, users])

  // 3. Open Modal & Fetch User Transactions
  const openUserModal = async (user) => {
    setSelectedUser(user)
    setModalLoading(true)
    document.body.style.overflow = 'hidden' // Prevent background scrolling

    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setTransactions(data || [])
    } catch (err) {
      console.error('Failed to fetch transactions:', err.message)
    } finally {
      setModalLoading(false)
    }
  }

  const closeModal = () => {
    setSelectedUser(null)
    setTransactions([])
    document.body.style.overflow = 'unset'
  }

  return (
    <div className="admin-container">
      
      {/* Search Header */}
      <div className="toolbar">
        <div className="search-wrap">
          <Search size={16} color="#64748b" className="search-icon" />
          <input 
            type="text" 
            placeholder="Search by email, name, or UID..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="user-count">
          Total Clients: <strong>{filteredUsers.length}</strong>
        </div>
      </div>

      {/* User List Table */}
      <div className="table-container">
        {loading ? (
          <div className="sys-loading">Loading client database...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="empty-state">No clients found matching your search.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Client UID</th>
                <th>Identity</th>
                <th>Corporate Wallet</th>
                <th>Joined Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u.id}>
                  <td className="mono uid">{(u.id || 'N/A').split('-')[0].toUpperCase()}</td>
                  <td>
                    <div className="client-identity">
                      <span className="fw-bold">{u.full_name || 'Unnamed Client'}</span>
                      <span className="sub-text">{u.email}</span>
                    </div>
                  </td>
                  <td className="fw-bold text-navy">
                    ₹{(parseFloat(u.wallet_balance) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="sub-text">
                    {new Date(u.created_at).toLocaleDateString('en-IN')}
                  </td>
                  <td>
                    <button className="view-btn" onClick={() => openUserModal(u)}>
                      View Ledger
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Modal Popup */}
      {selectedUser && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            
            <div className="modal-header">
              <div className="mh-title">
                <Shield size={18} color="#36baad" />
                <h2>Client Ledger & Profile</h2>
              </div>
              <button className="close-btn" onClick={closeModal}><X size={20} /></button>
            </div>

            <div className="modal-body">
              {/* Top Overview Cards */}
              <div className="info-grid">
                <div className="info-card">
                  <span className="ic-label"><User size={12}/> Primary Identity</span>
                  <span className="ic-val">{selectedUser.full_name || 'Not Provided'}</span>
                  <span className="ic-sub"><Mail size={10}/> {selectedUser.email}</span>
                </div>
                <div className="info-card">
                  <span className="ic-label"><Wallet size={12}/> Wallet Balance</span>
                  <span className="ic-val text-navy">₹{(parseFloat(selectedUser.wallet_balance) || 0).toLocaleString('en-IN')}</span>
                  <span className="ic-sub">Current Available Funds</span>
                </div>
                <div className="info-card">
                  <span className="ic-label"><MapPin size={12}/> Billing Location</span>
                  <span className="ic-val">{selectedUser.billing_details?.country || 'India'}</span>
                  <span className="ic-sub">{selectedUser.billing_details?.state || 'State not set'}</span>
                </div>
              </div>

              {/* Transactions Ledger */}
              <div className="ledger-section">
                <h3><ReceiptText size={16}/> Transaction History</h3>
                
                <div className="ledger-table-wrap">
                  {modalLoading ? (
                    <div className="sys-loading small">Fetching ledger...</div>
                  ) : transactions.length === 0 ? (
                    <div className="empty-state small">No transactions on record.</div>
                  ) : (
                    <table className="ledger-table">
                      <thead>
                        <tr>
                          <th>Type</th>
                          <th>Amount</th>
                          <th>Method</th>
                          <th>Description</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.map(t => (
                          <tr key={t.id}>
                            <td>
                              <span className={`badge ${t.type === 'recharge' ? 'badge-green' : 'badge-blue'}`}>
                                {t.type}
                              </span>
                            </td>
                            <td className="fw-bold">₹{t.amount}</td>
                            <td className="caps">{t.payment_method}</td>
                            <td className="desc">{t.description}</td>
                            <td className="date">{new Date(t.created_at).toLocaleString('en-IN')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .admin-container { width: 100%; display: flex; flex-direction: column; gap: 24px; }
        
        /* TOOLBAR */
        .toolbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
        .search-wrap { position: relative; flex: 1; min-width: 250px; max-width: 400px; }
        .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); }
        .search-wrap input { width: 100%; padding: 10px 10px 10px 36px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; outline: none; transition: border-color 0.2s; }
        .search-wrap input:focus { border-color: #000080; }
        .user-count { font-size: 12px; color: #64748b; background: #f8fafc; padding: 8px 16px; border-radius: 6px; border: 1px solid #e2e8f0; }
        
        /* TABLE */
        .table-container { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); }
        .data-table { width: 100%; border-collapse: collapse; text-align: left; }
        .data-table th { padding: 12px 24px; background: #f8fafc; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #e2e8f0; }
        .data-table td { padding: 16px 24px; border-bottom: 1px solid #f1f5f9; font-size: 13px; vertical-align: middle; }
        .client-identity { display: flex; flex-direction: column; gap: 2px; }
        .mono { font-family: monospace; }
        .uid { font-size: 11px; font-weight: 700; color: #94a3b8; }
        .fw-bold { font-weight: 700; color: #0f172a; }
        .text-navy { color: #000080; font-weight: 900; }
        .sub-text { font-size: 11px; color: #64748b; }
        
        .view-btn { background: #f8fafc; color: #000080; border: 1px solid #cbd5e1; padding: 6px 12px; font-size: 11px; font-weight: 700; border-radius: 4px; cursor: pointer; text-transform: uppercase; transition: all 0.2s; }
        .view-btn:hover { background: #000080; color: #fff; border-color: #000080; }

        /* MODAL OVERLAY */
        .modal-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(15, 23, 42, 0.7); backdrop-filter: blur(4px); z-index: 100; display: flex; align-items: center; justify-content: center; padding: 24px; }
        .modal-content { background: #fff; width: 100%; max-width: 900px; max-height: 90vh; border-radius: 12px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1); animation: modalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes modalIn { from { opacity: 0; transform: translateY(20px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
        
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #e2e8f0; background: #f8fafc; }
        .mh-title { display: flex; align-items: center; gap: 10px; }
        .mh-title h2 { margin: 0; font-size: 16px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; }
        .close-btn { background: none; border: none; cursor: pointer; color: #64748b; transition: color 0.2s; padding: 4px; display: flex; }
        .close-btn:hover { color: #dc2626; }
        
        .modal-body { padding: 24px; overflow-y: auto; display: flex; flex-direction: column; gap: 32px; }
        
        /* INFO CARDS */
        .info-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
        .info-card { border: 1px solid #e2e8f0; padding: 16px; border-radius: 8px; display: flex; flex-direction: column; gap: 6px; background: #fff; }
        .ic-label { display: flex; align-items: center; gap: 6px; font-size: 10px; font-weight: 800; text-transform: uppercase; color: #64748b; letter-spacing: 0.05em; }
        .ic-val { font-size: 15px; font-weight: 700; color: #0f172a; }
        .ic-sub { display: flex; align-items: center; gap: 4px; font-size: 11px; color: #94a3b8; }
        
        /* LEDGER TABLE */
        .ledger-section h3 { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 800; color: #0f172a; text-transform: uppercase; margin: 0 0 16px; }
        .ledger-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
        .ledger-table { width: 100%; border-collapse: collapse; text-align: left; }
        .ledger-table th { padding: 10px 16px; background: #f8fafc; font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; }
        .ledger-table td { padding: 12px 16px; font-size: 12px; border-bottom: 1px solid #f1f5f9; color: #334155; }
        
        .badge { padding: 4px 8px; border-radius: 4px; font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; }
        .badge-green { background: #dcfce7; color: #059669; }
        .badge-blue { background: #e0e7ff; color: #3730a3; }
        .caps { text-transform: uppercase; font-size: 10px; font-weight: 700; }
        .desc { font-weight: 600; color: #0f172a; max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .date { color: #64748b; font-family: monospace; }
        
        .sys-loading, .empty-state { padding: 40px; text-align: center; color: #64748b; font-size: 13px; font-weight: 600; }
        .small { padding: 24px; font-size: 12px; }

        /* MOBILE RESPONSIVE */
        @media (max-width: 768px) {
          .toolbar { flex-direction: column; align-items: stretch; }
          .search-wrap { max-width: 100%; }
          .modal-overlay { padding: 12px; }
          .data-table th:nth-child(4), .data-table td:nth-child(4) { display: none; } /* Hide joined date on mobile */
          .ledger-table th:nth-child(4), .ledger-table td:nth-child(4) { display: none; } /* Hide desc on mobile */
        }
      `}</style>
    </div>
  )
}