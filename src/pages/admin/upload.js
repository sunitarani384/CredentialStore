// src/pages/admin/upload.js
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { PlusCircle, Save, FolderTree, Trash2, List, ChevronLeft, ChevronRight } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { supabase } from '../../lib/supabase'

const ITEMS_PER_PAGE = 20

export default function AdminUpload() {
  const router = useRouter()
  const [formData, setFormData] = useState({ title: '', username: '', password: '', price: '', category_id: '' })
  const [categories, setCategories] = useState([])
  const [credentialsList, setCredentialsList] = useState([])
  const [status, setStatus] = useState({ type: '', msg: '' })
  const [loading, setLoading] = useState(false)
  const [listLoading, setListLoading] = useState(true)

  useEffect(() => {
    fetchCategories()
    fetchCredentials()
  }, [])

  async function fetchCategories() {
    const { data } = await supabase.from('categories').select('*').order('name')
    if (data) setCategories(data)
  }

  async function fetchCredentials() {
    setListLoading(true)
    const { data } = await supabase
      .from('credentials')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setCredentialsList(data)
    setListLoading(false)
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this credential? This action cannot be undone.")) return
    
    try {
      const { error } = await supabase.from('credentials').delete().eq('id', id)
      if (error) throw error
      fetchCredentials() // Refresh list after deletion
    } catch (err) {
      alert("Failed to delete credential: " + err.message)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setStatus({ type: '', msg: '' })

    try {
      const res = await fetch('/api/admin/credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_ADMIN_MASTERKEY}`
        },
        body: JSON.stringify(formData)
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.message)
      
      setStatus({ type: 'success', msg: 'Credential published to marketplace successfully.' })
      setFormData({ title: '', username: '', password: '', price: '', category_id: '' })
      fetchCredentials() // Refresh list immediately after new publish
    } catch (err) {
      setStatus({ type: 'error', msg: err.message })
    } finally {
      setLoading(false)
    }
  }

  // Pagination Logic
  const currentPage = parseInt(router.query.page) || 1
  const totalPages = Math.ceil(credentialsList.length / ITEMS_PER_PAGE) || 1
  const displayCredentials = credentialsList.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)

  return (
    <AdminLayout title="Publish New Credential">
      <div className="upload-container">
        
        {status.msg && (
          <div className={`status-banner ${status.type}`}>
            {status.msg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="upload-form">
          <div className="form-section">
            <h3 className="section-title"><PlusCircle size={14}/> Display Information</h3>
            
            <div className="input-row">
              <label>Public Title</label>
              <input 
                type="text" 
                placeholder="e.g. Premium Analytics Account" 
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                required 
              />
            </div>

            <div className="grid-2">
              <div className="input-row">
                <label>Category</label>
                <div className="select-wrapper">
                  <select 
                    value={formData.category_id}
                    onChange={(e) => setFormData({...formData, category_id: e.target.value})}
                    required
                  >
                    <option value="" disabled>Select a category...</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="input-row">
                <label>Price (₹)</label>
                <input 
                  type="number" 
                  placeholder="0.00" 
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                  required 
                />
              </div>
            </div>
          </div>

          <div className="form-section highlight-bg">
            <h3 className="section-title"><PlusCircle size={14}/> Secure Credentials (Hidden until sold)</h3>
            <div className="grid-2">
              <div className="input-row">
                <label>Username / Email</label>
                <input 
                  type="text" 
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  required 
                  className="mono-input"
                />
              </div>
              <div className="input-row">
                <label>Password</label>
                <input 
                  type="text" 
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  required 
                  className="mono-input"
                />
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? 'Publishing...' : <><Save size={16} /> Publish to Storefront</>}
          </button>
        </form>
      </div>

      {/* --- PUBLISHED CREDENTIALS LEDGER --- */}
      <div className="ledger-wrapper">
        <div className="table-section-title">
          <h3><List size={16}/> Published Credentials Ledger</h3>
        </div>

        <div className="admin-table-container">
          <div className="table-header">
            <div className="th-col">Asset Title</div>
            <div className="th-col">Price</div>
            <div className="th-col">Status</div>
            <div className="th-col">Added On</div>
            <div className="th-col action-col">Action</div>
          </div>
          
          {listLoading ? (
            <div className="tr-skel" />
          ) : displayCredentials.length === 0 ? (
            <div className="empty-row">No credentials published yet.</div>
          ) : (
            displayCredentials.map(item => (
              <div key={item.id} className="table-row">
                <div className="td-col td-title">
                  {item.title}
                  <span className="td-id">UID: {item.id.split('-')[0].toUpperCase()}</span>
                </div>
                <div className="td-col font-mono amount-text">₹{item.price}</div>
                <div className="td-col">
                  <span className={`status-badge ${item.status === 'available' ? 'bg-green' : 'bg-red'}`}>
                    {item.status}
                  </span>
                </div>
                <div className="td-col date-text">
                  {new Date(item.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                </div>
                <div className="td-col action-col">
                  <button onClick={() => handleDelete(item.id)} className="del-btn" title="Delete Asset">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* PAGINATION UI */}
        {totalPages > 1 && (
          <div className="pagination-wrap">
            {currentPage > 1 ? (
              <Link href={{ pathname: '/admin/upload', query: { ...router.query, page: currentPage - 1 } }} className="page-link">
                <ChevronLeft size={16} /> Prev
              </Link>
            ) : (
              <span className="page-link disabled"><ChevronLeft size={16} /> Prev</span>
            )}
            
            <span className="page-indicator">
              Page <strong>{currentPage}</strong> of {totalPages}
            </span>
            
            {currentPage < totalPages ? (
              <Link href={{ pathname: '/admin/upload', query: { ...router.query, page: currentPage + 1 } }} className="page-link">
                Next <ChevronRight size={16} />
              </Link>
            ) : (
              <span className="page-link disabled">Next <ChevronRight size={16} /></span>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        .upload-container { max-width:600px; }
        .status-banner { padding:12px 16px; border-radius:4px; font-size:13px; font-weight:600; margin-bottom:24px; }
        .status-banner.success { background:#dcfce7; color:#059669; border:1px solid #bbf7d0; }
        .status-banner.error { background:#fee2e2; color:#dc2626; border:1px solid #fecaca; }
        
        .upload-form { background:#fff; border:1px solid #e2e8f0; border-radius:8px; overflow:hidden; }
        .form-section { padding:24px; border-bottom:1px solid #e2e8f0; }
        .form-section.highlight-bg { background:#f8fafc; }
        .section-title { display:flex; align-items:center; gap:8px; margin:0 0 20px; font-size:12px; font-weight:800; text-transform:uppercase; color:#0f172a; letter-spacing:0.05em; }
        
        .grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
        
        .input-row { display:flex; flex-direction:column; gap:8px; margin-bottom:16px; }
        .input-row:last-child { margin-bottom:0; }
        .input-row label { font-size:12px; font-weight:700; color:#64748b; }
        
        .input-row input, .select-wrapper select { width:100%; box-sizing:border-box; padding:10px 12px; border:1px solid #cbd5e1; border-radius:4px; font-size:14px; outline:none; transition:border-color 0.2s; background:#fff; }
        .input-row input:focus, .select-wrapper select:focus { border-color:#000080; }
        
        .select-wrapper { position:relative; width:100%; }
        .select-wrapper select { appearance:none; padding-right:32px; cursor:pointer; }
        .select-wrapper::after { content:"▼"; position:absolute; right:12px; top:50%; transform:translateY(-50%); font-size:10px; color:#94a3b8; pointer-events:none; }
        
        .mono-input { font-family:monospace; }
        
        .submit-btn { width:100%; display:flex; align-items:center; justify-content:center; gap:8px; background:#000080; color:#fff; border:none; padding:16px; font-size:14px; font-weight:700; cursor:pointer; transition:background 0.2s; }
        .submit-btn:hover:not(:disabled) { background:#36baad; }
        .submit-btn:disabled { opacity:0.7; cursor:not-allowed; }
        /* --- LEDGER STYLES --- */
        .ledger-wrapper { margin-top: 48px; max-width: 1000px; }
        .table-section-title { margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid #e2e8f0; }
        .table-section-title h3 { margin: 0; font-size: 14px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; display: flex; align-items: center; gap: 8px; }

        .admin-table-container { background:#fff; border:1px solid #e2e8f0; border-radius:8px; overflow-x:auto; box-shadow: 0 1px 3px rgba(0,0,0,0.02); }
        .table-header { display:grid; grid-template-columns: 2fr 1fr 1fr 1fr 60px; gap:16px; padding:12px 20px; background:#f8fafc; border-bottom:1px solid #e2e8f0; font-size:11px; font-weight:800; text-transform:uppercase; color:#64748b; letter-spacing:0.05em; min-width: 600px; }
        .table-row { display:grid; grid-template-columns: 2fr 1fr 1fr 1fr 60px; gap:16px; padding:16px 20px; border-bottom:1px solid #f1f5f9; align-items:center; transition: background 0.2s; min-width: 600px; }
        .table-row:hover { background: #f8fafc; }
        .table-row:last-child { border-bottom:none; }
        
        .td-col { font-size:13px; color:#0f172a; font-weight:600; }
        .td-title { display:flex; flex-direction:column; gap:4px; }
        .td-id { font-size:10px; color:#94a3b8; font-family:monospace; font-weight: 700; letter-spacing: 0.05em; }
        
        .font-mono { font-family:monospace; }
        .amount-text { color: #059669; font-weight: 800; font-size: 14px; }
        .date-text { color: #64748b; font-size: 12px; font-weight: 500; }
        
        .status-badge { font-size:10px; font-weight:800; text-transform:uppercase; padding:4px 8px; border-radius:4px; letter-spacing:0.05em; width: fit-content; }
        .bg-green { background:#dcfce7; color:#059669; border: 1px solid #bbf7d0; }
        .bg-red { background:#fee2e2; color:#dc2626; border: 1px solid #fecaca; }

        .action-col { text-align: right; justify-content: flex-end; }
        .del-btn { background: none; border: none; color: #94a3b8; cursor: pointer; padding: 6px; border-radius: 4px; transition: all 0.2s; display: inline-flex; align-items: center; justify-content: center; }
        .del-btn:hover { background: #fee2e2; color: #dc2626; }

        .tr-skel { height:40px; margin:16px; background:#f1f5f9; border-radius:4px; animation:shimmer 1.5s infinite; }
        .empty-row { padding: 48px; text-align: center; color: #94a3b8; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
        @keyframes shimmer { 0%,100%{opacity:1}50%{opacity:0.5} }

        /* PAGINATION CSS */
        .pagination-wrap { display:flex; align-items:center; justify-content:center; gap:24px; padding-top:24px; margin-top:16px; border-top:1px solid #e2e8f0; }
        .pagination-wrap :global(.page-link) { display:flex; align-items:center; gap:6px; background:#fff; border:1px solid #cbd5e1; padding:8px 16px; font-size:13px; font-weight:700; color:#0f172a; border-radius:5px; cursor:pointer; transition:all 0.2s; text-decoration:none; }
        .pagination-wrap :global(.page-link:hover:not(.disabled)) { border-color:#000080; color:#000080; }
        .pagination-wrap :global(.page-link.disabled) { opacity:0.5; cursor:not-allowed; background:#f8fafc; }
        .page-indicator { font-size:13px; color:#64748b; }
        .page-indicator strong { color:#0f172a; }
      `}</style>
    </AdminLayout>
  )
}