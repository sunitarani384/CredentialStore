// src/pages/admin/earnings.js
import { useState, useEffect } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import Link from 'next/link'
import AdminLayout from '../../components/AdminLayout'
import { supabase } from '../../lib/supabase'
import { IndianRupee, TrendingUp, Calendar, CreditCard, ArrowDownLeft, ChevronLeft, ChevronRight } from 'lucide-react'

const ITEMS_PER_PAGE = 20

export default function AdminEarnings() {
  const router = useRouter()
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ total: 0, today: 0, month: 0 })

  useEffect(() => {
    fetchEarnings()
  }, [])

  const fetchEarnings = async () => {
    setLoading(true)
    try {
      // Fetch ALL inbound fiat (Recharges + Direct Razorpay Purchases)
      const { data, error } = await supabase
        .from('transactions')
        .select(`
          *,
          custom_users ( email )
        `)
        .eq('payment_method', 'razorpay')
        .order('created_at', { ascending: false })

      if (error) throw error

      const txs = data || []
      setTransactions(txs)

      // Calculate Stats
      let total = 0
      let today = 0
      let month = 0

      const todayStr = new Date().toISOString().split('T')[0]
      const currentMonthStr = todayStr.substring(0, 7) // YYYY-MM

      txs.forEach(tx => {
        const amt = parseFloat(tx.amount) || 0
        total += amt

        const txDateStr = tx.created_at.split('T')[0]
        if (txDateStr === todayStr) {
          today += amt
        }
        if (txDateStr.startsWith(currentMonthStr)) {
          month += amt
        }
      })

      setStats({ total, today, month })
    } catch (err) {
      console.error('Error fetching earnings:', err)
    } finally {
      setLoading(false)
    }
  }

  // Pagination Logic
  const currentPage = parseInt(router.query.page) || 1
  const totalPages = Math.ceil(transactions.length / ITEMS_PER_PAGE) || 1
  const displayTransactions = transactions.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)

  return (
    <AdminLayout title="Revenue & Earnings">
      <Head>
        <title>Revenue Ledger | Admin Portal</title>
      </Head>

      {/* STATS CARDS */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="sc-header">
            <span className="sc-icon green-bg"><IndianRupee size={18} /></span>
            <span className="sc-action">All Time</span>
          </div>
          <div className="sc-body">
            <span className="sc-value">₹{stats.total.toLocaleString('en-IN')}</span>
            <span className="sc-label">Total Realized Revenue</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="sc-header">
            <span className="sc-icon purple-bg"><TrendingUp size={18} /></span>
            <span className="sc-action">Today</span>
          </div>
          <div className="sc-body">
            <span className="sc-value">₹{stats.today.toLocaleString('en-IN')}</span>
            <span className="sc-label">Today's Revenue</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="sc-header">
            <span className="sc-icon blue-bg"><Calendar size={18} /></span>
            <span className="sc-action">This Month</span>
          </div>
          <div className="sc-body">
            <span className="sc-value">₹{stats.month.toLocaleString('en-IN')}</span>
            <span className="sc-label">Monthly Revenue</span>
          </div>
        </div>
      </div>

      {/* TRANSACTIONS TABLE */}
      <div className="table-section-title">
        <h3><ArrowDownLeft size={16} /> Inbound Fiat Ledger (Recharges & Direct)</h3>
      </div>

      <div className="admin-table-container">
        <div className="table-header">
          <div className="th-col">Date & Time</div>
          <div className="th-col">Client</div>
          <div className="th-col">Gateway</div>
          <div className="th-col">Amount</div>
        </div>
        
        {loading ? (
          <div className="tr-skel" />
        ) : displayTransactions.length === 0 ? (
          <div className="empty-row">No revenue transactions found yet.</div>
        ) : (
          displayTransactions.map(tx => (
            <div key={tx.id} className="table-row">
              <div className="td-col td-title">
                {new Date(tx.created_at).toLocaleString('en-IN', {
                  dateStyle: 'medium',
                  timeStyle: 'short'
                })}
                <span className="td-id">TXN: {tx.id.split('-')[0].toUpperCase()}</span>
              </div>
              <div className="td-col fw-bold">{tx.custom_users?.email || 'Unknown User'}</div>
              <div className="td-col">
                <span className={`status-badge ${tx.type === 'recharge' ? 'bg-blue' : 'bg-green'}`}>
                  <CreditCard size={10} style={{ display: 'inline', marginRight: '4px' }}/>
                  {tx.type === 'recharge' ? 'Recharge' : 'Direct Checkout'}
                </span>
              </div>
              <div className="td-col amount-text">₹{parseFloat(tx.amount).toLocaleString('en-IN')}</div>
            </div>
          ))
        )}
      </div>

      {/* PAGINATION UI */}
      {totalPages > 1 && (
        <div className="pagination-wrap">
          {currentPage > 1 ? (
            <Link href={{ pathname: '/admin/earnings', query: { ...router.query, page: currentPage - 1 } }} className="page-link">
              <ChevronLeft size={16} /> Prev
            </Link>
          ) : (
            <span className="page-link disabled"><ChevronLeft size={16} /> Prev</span>
          )}
          
          <span className="page-indicator">
            Page <strong>{currentPage}</strong> of {totalPages}
          </span>
          
          {currentPage < totalPages ? (
            <Link href={{ pathname: '/admin/earnings', query: { ...router.query, page: currentPage + 1 } }} className="page-link">
              Next <ChevronRight size={16} />
            </Link>
          ) : (
            <span className="page-link disabled">Next <ChevronRight size={16} /></span>
          )}
        </div>
      )}

      <style jsx>{`
        /* STATS GRID (Reused from Dashboard) */
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-bottom: 36px; }
        .stat-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between; }
        
        .sc-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
        .sc-icon { width: 36px; height: 36px; border-radius: 6px; display: flex; align-items: center; justify-content: center; }
        .green-bg { background: #dcfce7; color: #059669; }
        .purple-bg { background: #f3e8ff; color: #9333ea; }
        .blue-bg { background: #e0f2fe; color: #0284c7; }
        
        .sc-action { font-size: 11px; font-weight: 800; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; }
        .sc-body { display: flex; flex-direction: column; gap: 4px; }
        .sc-value { font-size: 28px; font-weight: 900; color: #0f172a; line-height: 1; }
        .sc-label { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }

        .table-section-title { margin-bottom: 16px; display: flex; align-items: center; }
        .table-section-title h3 { margin: 0; display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; }

        /* TABLE STYLES */
        .admin-table-container { background:#fff; border:1px solid #e2e8f0; border-radius:8px; overflow-x:auto; }
        .table-header { display:grid; grid-template-columns: 1.5fr 1.5fr 1fr 1fr; gap:16px; padding:12px 20px; background:#f8fafc; border-bottom:2px solid #e2e8f0; font-size:11px; font-weight:700; text-transform:uppercase; color:#64748b; letter-spacing:0.05em; min-width: 600px; }
        .table-row { display:grid; grid-template-columns: 1.5fr 1.5fr 1fr 1fr; gap:16px; padding:16px 20px; border-bottom:1px solid #f1f5f9; align-items:center; min-width: 600px; }
        .table-row:last-child { border-bottom:none; }
        
        .td-col { font-size:13px; color:#0f172a; font-weight:500; }
        .td-title { display:flex; flex-direction:column; gap:4px; }
        .td-id { font-size:10px; color:#94a3b8; font-family:monospace; }
        .fw-bold { font-weight:700; }
        .amount-text { font-size:15px; font-weight:900; color:#059669; }
        
        .status-badge { font-size:10px; font-weight:800; text-transform:uppercase; padding:4px 8px; border-radius:4px; letter-spacing:0.05em; display: inline-flex; align-items: center; }
        .bg-blue { background:#e0e7ff; color:#3730a3; }
        
        .tr-skel { height:40px; margin:16px; background:#f1f5f9; border-radius:4px; animation:shimmer 1.5s infinite; }
        .empty-row { padding: 32px; text-align: center; color: #94a3b8; font-size: 13px; font-weight: 600; }
        
        /* PAGINATION CSS */
        .pagination-wrap { display:flex; align-items:center; justify-content:center; gap:24px; padding-top:24px; margin-top:16px; border-top:1px solid #e2e8f0; }
        .pagination-wrap :global(.page-link) { display:flex; align-items:center; gap:6px; background:#fff; border:1px solid #cbd5e1; padding:8px 16px; font-size:13px; font-weight:700; color:#0f172a; border-radius:5px; cursor:pointer; transition:all 0.2s; text-decoration:none; }
        .pagination-wrap :global(.page-link:hover:not(.disabled)) { border-color:#000080; color:#000080; }
        .pagination-wrap :global(.page-link.disabled) { opacity:0.5; cursor:not-allowed; background:#f8fafc; }
        .page-indicator { font-size:13px; color:#64748b; }
        .page-indicator strong { color:#0f172a; }

        @keyframes shimmer { 0%,100%{opacity:1}50%{opacity:0.5} }
      `}</style>
    </AdminLayout>
  )
}