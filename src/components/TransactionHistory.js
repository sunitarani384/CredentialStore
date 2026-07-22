// src/components/TransactionHistory.js
import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Wallet, CreditCard, ArrowDownLeft, ArrowUpRight, Hash, Clock, FileText } from 'lucide-react'
import { supabase } from '../lib/supabase'

const ITEMS_PER_PAGE = 20

export default function TransactionHistory({ userId }) {
  const [transactions, setTransactions] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  // Fetch unified transactions (Purchases + Recharges)
  useEffect(() => {
    async function fetchTransactions() {
      setLoading(true)
      try {
        const from = (page - 1) * ITEMS_PER_PAGE
        const to = from + ITEMS_PER_PAGE - 1

        // Requires a 'transactions' ledger table in your database
        const { data, error, count } = await supabase
          .from('transactions')
          .select('*', { count: 'exact' })
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .range(from, to)

        if (error) throw error
        setTransactions(data || [])
        setTotal(count || 0)
      } catch (err) {
        console.error('Error fetching transactions:', err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchTransactions()
  }, [userId, page])

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE) || 1

  return (
    <div className="tab-panel">
      <div className="panel-header">
        <h2>Transaction Ledger</h2>
        <p>Complete audit trail of all corporate recharges and asset acquisitions.</p>
      </div>

      <div className="ledger-container">
        {loading ? (
          <div className="system-state">
            <div className="loader-line"></div>
            <span>Syncing ledger records...</span>
          </div>
        ) : transactions.length === 0 ? (
          <div className="system-state empty">
            <FileText size={32} />
            <p>No transaction history found.</p>
          </div>
        ) : (
          <div className="tx-list">
            {/* Desktop Header */}
            <div className="tx-list-header">
              <div className="th-col">Transaction Details</div>
              <div className="th-col">Payment Reference</div>
              <div className="th-col right">Amount</div>
            </div>

            {/* List Items */}
            <div className="tx-list-body">
              {transactions.map(tx => {
                const isRecharge = tx.type === 'recharge'
                return (
                  <div key={tx.id} className="tx-row">
                    
                    {/* Column 1: Type & Date */}
                    <div className="tx-col detail-col">
                      <div className={`tx-icon ${isRecharge ? 'credit' : 'debit'}`}>
                        {isRecharge ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                      </div>
                      <div className="tx-meta">
                        <span className="tx-title">{tx.description}</span>
                        <span className="tx-date">
                          <Clock size={10} /> 
                          {new Date(tx.created_at).toLocaleString('en-IN', { 
                            dateStyle: 'medium', timeStyle: 'short' 
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Column 2: Payment Method & ID */}
                    <div className="tx-col ref-col">
                      <div className="tx-method">
                        {tx.payment_method === 'razorpay' ? (
                          <><CreditCard size={12} /> Razorpay Gateway</>
                        ) : (
                          <><Wallet size={12} /> Corporate Wallet</>
                        )}
                      </div>
                      <div className="tx-id">
                        <Hash size={10} />
                        <code>{tx.payment_id || `INT-${tx.id.split('-')[0].toUpperCase()}`}</code>
                      </div>
                    </div>

                    {/* Column 3: Amount & Status */}
                    <div className="tx-col amount-col">
                      <div className={`tx-amount ${isRecharge ? 'text-green' : 'text-dark'}`}>
                        {isRecharge ? '+' : '-'} ₹{parseFloat(tx.amount).toLocaleString('en-IN')}
                      </div>
                      <div className="tx-status success">Completed</div>
                    </div>

                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Pagination (20 per page) */}
      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="page-btn">
            <ChevronLeft size={16} /> Prev
          </button>
          <span className="page-info">Page {page} of {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="page-btn">
            Next <ChevronRight size={16} />
          </button>
        </div>
      )}

      <style jsx>{`
        .tab-panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); overflow: hidden; }
        .panel-header { padding: 24px; border-bottom: 1px solid #e2e8f0; background: #f8fafc; }
        .panel-header h2 { margin: 0 0 4px; font-size: 16px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; }
        .panel-header p { margin: 0; font-size: 12px; color: #64748b; }

        .system-state { padding: 64px 24px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; color: #64748b; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; }
        .system-state.empty { color: #94a3b8; }
        .loader-line { width: 120px; height: 2px; background: #e2e8f0; position: relative; overflow: hidden; }
        .loader-line::after { content: ''; position: absolute; left: 0; top: 0; height: 100%; width: 40%; background: #000080; animation: slide 1s ease-in-out infinite alternate; }
        @keyframes slide { 0% { left: -40%; } 100% { left: 100%; } }

        /* GRID LIST LAYOUT */
        .ledger-container { width: 100%; }
        .tx-list { display: flex; flex-direction: column; }
        
        .tx-list-header { display: grid; grid-template-columns: 2fr 1.5fr 1fr; gap: 16px; padding: 12px 24px; background: #fff; border-bottom: 2px solid #f1f5f9; }
        .th-col { font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
        .th-col.right { text-align: right; }

        .tx-list-body { display: flex; flex-direction: column; }
        .tx-row { display: grid; grid-template-columns: 2fr 1.5fr 1fr; gap: 16px; padding: 16px 24px; border-bottom: 1px solid #f1f5f9; transition: background 0.2s; align-items: center; }
        .tx-row:hover { background: #f8fafc; }

        /* COLUMN 1: Details */
        .detail-col { display: flex; align-items: center; gap: 12px; }
        .tx-icon { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 6px; }
        .tx-icon.credit { background: #dcfce7; color: #059669; }
        .tx-icon.debit { background: #f1f5f9; color: #475569; }
        
        .tx-meta { display: flex; flex-direction: column; gap: 4px; }
        .tx-title { font-size: 13px; font-weight: 700; color: #0f172a; }
        .tx-date { display: flex; align-items: center; gap: 4px; font-size: 11px; color: #64748b; font-weight: 600; }

        /* COLUMN 2: Reference */
        .ref-col { display: flex; flex-direction: column; gap: 6px; justify-content: center; }
        .tx-method { display: flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.05em; }
        .tx-id { display: flex; align-items: center; gap: 4px; color: #94a3b8; }
        .tx-id code { font-family: monospace; font-size: 12px; font-weight: 600; color: #0f172a; }

        /* COLUMN 3: Amount */
        .amount-col { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
        .tx-amount { font-size: 15px; font-weight: 800; letter-spacing: -0.02em; }
        .text-green { color: #059669; }
        .text-dark { color: #0f172a; }
        .tx-status { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; padding: 2px 6px; border-radius: 4px; }
        .tx-status.success { background: #e2e8f0; color: #475569; }

        /* PAGINATION */
        .pagination { display: flex; align-items: center; justify-content: space-between; padding: 16px 24px; background: #f8fafc; border-top: 1px solid #e2e8f0; }
        .page-btn { display: flex; align-items: center; gap: 4px; background: #fff; border: 1px solid #cbd5e1; padding: 8px 12px; border-radius: 4px; font-size: 12px; font-weight: 700; cursor: pointer; color: #0f172a; transition: all 0.2s; text-transform: uppercase; letter-spacing: 0.05em; }
        .page-btn:hover:not(:disabled) { border-color: #000080; color: #000080; }
        .page-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .page-info { font-size: 11px; font-weight: 800; color: #64748b; letter-spacing: 0.05em; text-transform: uppercase; }

        /* MOBILE RESPONSIVE (Transforms Grid to Stacked List) */
        @media (max-width: 768px) {
          .tx-list-header { display: none; /* Hide header on mobile */ }
          .tx-row { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; position: relative; padding: 20px; }
          
          .amount-col { position: absolute; top: 20px; right: 20px; align-items: flex-end; }
          .tx-status { display: none; /* Simplify UI on mobile */ }
          
          .ref-col { padding-left: 44px; /* Align with text, bypassing icon */ margin-top: -4px; }
        }
      `}</style>
    </div>
  )
}