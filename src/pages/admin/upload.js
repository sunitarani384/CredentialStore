// src/pages/admin/upload.js
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { PlusCircle, Save, Trash2, List, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, AlertTriangle, Edit, Lock } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { supabase } from '../../lib/supabase'

const ITEMS_PER_PAGE = 20

export default function AdminUpload() {
  const router = useRouter()
  const [formData, setFormData] = useState({ title: '', price: '', category_id: '' })
  const [credArray, setCredArray] = useState([{ username: '', password: '' }])
  
  const [categories, setCategories] = useState([])
  const [credentialsList, setCredentialsList] = useState([])
  const [status, setStatus] = useState({ type: '', msg: '' })
  const [loading, setLoading] = useState(false)
  const [listLoading, setListLoading] = useState(true)

  const [expandedGroups, setExpandedGroups] = useState({})
  const [deleteAlert, setDeleteAlert] = useState(null) 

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

  const toggleGroup = (title) => {
    setExpandedGroups(prev => ({ ...prev, [title]: !prev[title] }))
  }

  const executeDelete = async () => {
    try {
      if (deleteAlert.type === 'single') {
        const { error } = await supabase.from('credentials').delete().eq('id', deleteAlert.target)
        if (error) throw error
      } else if (deleteAlert.type === 'group') {
        const { error } = await supabase.from('credentials').delete().eq('title', deleteAlert.target)
        if (error) throw error
      }
      setDeleteAlert(null)
      fetchCredentials() 
    } catch (err) {
      alert("Failed to delete: " + err.message)
    }
  }

  const handleEditGroup = (group) => {
    setFormData({
      title: group.title,
      price: group.price,
      category_id: group.items[0]?.category_id || ''
    })
    
    const existingCreds = group.items.map(item => ({
      id: item.id, 
      username: item.username,
      password: item.password,
      status: item.status
    }))

    setCredArray([{ username: '', password: '' }, ...existingCreds]) 
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCredChange = (index, field, value) => {
    const newArray = [...credArray]
    newArray[index][field] = value
    setCredArray(newArray)
  }

  const addCredField = () => setCredArray([{ username: '', password: '' }, ...credArray])
  const removeCredField = (index) => setCredArray(credArray.filter((_, i) => i !== index))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setStatus({ type: '', msg: '' })

    try {
      // Allow if EITHER username OR password is provided
      const validCredentials = credArray.filter(c => c.username || c.password)
      if (validCredentials.length === 0) throw new Error("Please add at least one credential (username or password).")

      const payload = {
        title: formData.title,
        category_id: formData.category_id,
        price: formData.price,
        credentials: validCredentials
      }

      const res = await fetch('/api/admin/credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_ADMIN_MASTERKEY}`
        },
        body: JSON.stringify(payload)
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.message)
      
      setStatus({ type: 'success', msg: `${validCredentials.length} Credential(s) saved successfully.` })
      setFormData({ title: '', price: '', category_id: '' })
      setCredArray([{ username: '', password: '' }])
      fetchCredentials() 
      
    } catch (err) {
      setStatus({ type: 'error', msg: err.message })
    } finally {
      setLoading(false)
    }
  }

  // --- GROUPING & PAGINATION LOGIC ---
  const groupedData = credentialsList.reduce((acc, curr) => {
    const key = curr.title;
    if (!acc[key]) {
      acc[key] = {
        title: curr.title,
        price: curr.price,
        created_at: curr.created_at,
        availableCount: 0,
        soldCount: 0,
        items: []
      };
    }
    acc[key].items.push(curr);
    if (curr.status === 'available') acc[key].availableCount += 1;
    else acc[key].soldCount += 1;
    return acc;
  }, {});
  
  const finalGroupedArray = Object.values(groupedData);
  const currentPage = parseInt(router.query.page) || 1
  const totalPages = Math.ceil(finalGroupedArray.length / ITEMS_PER_PAGE) || 1
  const displayGroups = finalGroupedArray.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)

  return (
    <AdminLayout title="Inventory Management">
      
      {/* PREMIUM DELETE ALERT MODAL */}
      {deleteAlert && (
        <div className="alert-overlay">
          <div className="alert-modal">
            <div className="alert-icon"><AlertTriangle size={32} color="#dc2626" /></div>
            <h2>Confirm Deletion</h2>
            <p>{deleteAlert.message}</p>
            <div className="alert-actions">
              <button onClick={() => setDeleteAlert(null)} className="alert-cancel">Cancel</button>
              <button onClick={executeDelete} className="alert-confirm">Yes, Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* --- NEW SPLIT LAYOUT CONTAINER --- */}
      <div className="admin-split-layout">
        
        {/* LEFT COLUMN: UPLOAD FORM */}
        <div className="left-panel">
          {status.msg && <div className={`status-banner ${status.type}`}>{status.msg}</div>}

          <form onSubmit={handleSubmit} className="upload-form">
            <div className="form-section">
              <h3 className="section-title"><PlusCircle size={14}/> Display Information</h3>
              <div className="input-row">
                <label>Public Title</label>
                <input 
                  type="text" placeholder="e.g. Premium Analytics Account" 
                  value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required 
                />
              </div>
              <div className="grid-2">
                <div className="input-row">
                  <label>Category</label>
                  <div className="select-wrapper">
                    <select value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})} required>
                      <option value="" disabled>Select a category...</option>
                      {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="input-row">
                  <label>Price (₹)</label>
                  <input type="number" placeholder="0.00" step="0.01" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} required />
                </div>
              </div>
            </div>

            <div className="form-section highlight-bg">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 className="section-title" style={{ margin: 0 }}><Lock size={14}/> Assets</h3>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" onClick={addCredField} className="add-more-btn">+ Add Row</button>
                  <button type="submit" disabled={loading} className="publish-top-btn">
                    <Save size={14} /> {loading ? 'Saving...' : 'Save All'}
                  </button>
                </div>
              </div>

              <div className="credentials-scroll-area">
                {credArray.map((cred, index) => (
                  <div key={index} className="cred-entry-box">
                    <div className="grid-2">
                      <div className="input-row">
                        <label>Username / Email</label>
                        <input type="text" value={cred.username} onChange={(e) => handleCredChange(index, 'username', e.target.value)} className="mono-input" />
                      </div>
                      <div className="input-row">
                        <label>Password</label>
                        <input type="text" value={cred.password} onChange={(e) => handleCredChange(index, 'password', e.target.value)} className="mono-input" />
                      </div>
                    </div>
                    {credArray.length > 1 && (
                      <button type="button" onClick={() => removeCredField(index)} className="remove-cred-btn">
                        <Trash2 size={14} /> Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </form>
        </div>

        {/* RIGHT COLUMN: LEDGER */}
        <div className="right-panel">
          <div className="ledger-wrapper">
            <div className="table-section-title">
              <h3><List size={16}/> Grouped Inventory Ledger</h3>
            </div>

            <div className="admin-table-container">
              <div className="table-header">
                <div className="th-col">Asset Group Title</div>
                <div className="th-col">Base Price</div>
                <div className="th-col">Inventory Stats</div>
                <div className="th-col">Added On</div>
                <div className="th-col action-col">Action</div>
              </div>
              
              {listLoading ? (
                <div className="tr-skel" />
              ) : displayGroups.length === 0 ? (
                <div className="empty-row">No credentials published yet.</div>
              ) : (
                displayGroups.map(group => (
                  <div key={group.title} className="group-wrapper">
                    <div className={`table-row group-row ${expandedGroups[group.title] ? 'expanded' : ''}`}>
                      <div className="td-col td-title group-title" onClick={() => toggleGroup(group.title)}>
                        <button className="expand-btn">
                          {expandedGroups[group.title] ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                        </button>
                        {group.title}
                      </div>
                      <div className="td-col font-mono amount-text">₹{group.price}</div>
                      <div className="td-col stat-badges">
                        <span className="status-badge bg-green">{group.availableCount} Avail</span>
                        <span className="status-badge bg-red">{group.soldCount} Sold</span>
                      </div>
                      <div className="td-col date-text">
                        {new Date(group.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </div>
                      <div className="td-col action-col">
                        <button onClick={() => handleEditGroup(group)} className="edit-btn bulk-edit" title="Add more credentials">
                          <Edit size={16} /> Edit
                        </button>
                        <button onClick={() => setDeleteAlert({ type: 'group', target: group.title, message: `This will permanently delete ALL ${group.items.length} assets under "${group.title}". Proceed?` })} className="del-btn bulk-del" title="Delete Entire Group">
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    </div>

                    {expandedGroups[group.title] && (
                      <div className="child-rows-container">
                        {group.items.map((item, idx) => (
                          <div key={item.id} className="table-row child-row">
                            <div className="td-col child-id">
                              <span className="item-num">#{idx + 1}</span>
                              <div>
                                <div>UID: {item.id.split('-')[0].toUpperCase()}</div>
                                <div className="child-auth">{item.username} / {item.password}</div>
                              </div>
                            </div>
                            <div className="td-col"></div>
                            <div className="td-col">
                              <span className={`status-badge ${item.status === 'available' ? 'bg-green' : 'bg-red'}`}>{item.status}</span>
                            </div>
                            <div className="td-col"></div>
                            <div className="td-col action-col">
                              <button onClick={() => setDeleteAlert({ type: 'single', target: item.id, message: `Delete asset UID: ${item.id.split('-')[0].toUpperCase()}?` })} className="del-btn single-del" title="Delete Single Asset">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {totalPages > 1 && (
              <div className="pagination-wrap">
                {currentPage > 1 ? (
                  <Link href={{ pathname: '/admin/upload', query: { ...router.query, page: currentPage - 1 } }} className="page-link"><ChevronLeft size={16} /> Prev</Link>
                ) : <span className="page-link disabled"><ChevronLeft size={16} /> Prev</span>}
                <span className="page-indicator">Page <strong>{currentPage}</strong> of {totalPages}</span>
                {currentPage < totalPages ? (
                  <Link href={{ pathname: '/admin/upload', query: { ...router.query, page: currentPage + 1 } }} className="page-link">Next <ChevronRight size={16} /></Link>
                ) : <span className="page-link disabled">Next <ChevronRight size={16} /></span>}
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        /* --- LAYOUT STRUCTURE (COMPACT) --- */
        .admin-split-layout { display: flex; gap: 24px; align-items: flex-start; }
        .left-panel { flex: 0 0 420px; } /* Increased width for comfortable spacing */
        .right-panel { flex: 1; min-width: 0; overflow: hidden; }
        
        .status-banner { padding: 8px 12px; border-radius:4px; font-size:12px; font-weight:600; margin-bottom:16px; }
        .status-banner.success { background:#dcfce7; color:#059669; border:1px solid #bbf7d0; }
        .status-banner.error { background:#fee2e2; color:#dc2626; border:1px solid #fecaca; }
        
        .upload-form { background:#fff; border:1px solid #e2e8f0; border-radius:6px; overflow:hidden; }
        .form-section { padding: 16px; border-bottom:1px solid #e2e8f0; }
        .form-section.highlight-bg { background:#f8fafc; }
        .section-title { display:flex; align-items:center; gap:6px; margin:0 0 12px; font-size:11px; font-weight:800; text-transform:uppercase; color:#0f172a; letter-spacing:0.05em; }
        
        .grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
        .input-row { display:flex; flex-direction:column; gap:4px; margin-bottom:12px; }
        .input-row:last-child { margin-bottom:0; }
        .input-row label { font-size:11px; font-weight:700; color:#64748b; }
        
        .input-row input, .select-wrapper select { width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #cbd5e1; border-radius:4px; font-size:12px; outline:none; transition:border-color 0.2s; background:#fff; }
        .input-row input:focus, .select-wrapper select:focus { border-color:#000080; }
        
        .select-wrapper { position:relative; width:100%; }
        .select-wrapper select { appearance:none; padding-right:24px; cursor:pointer; }
        .select-wrapper::after { content:"▼"; position:absolute; right:10px; top:50%; transform:translateY(-50%); font-size:9px; color:#94a3b8; pointer-events:none; }
        .mono-input { font-family:monospace; }
        
        /* Buttons */
        .publish-top-btn { background: #000080; color: #fff; border: none; padding: 6px 12px; font-size: 10px; font-weight: 800; text-transform: uppercase; border-radius: 4px; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; gap: 6px; }
        .publish-top-btn:hover:not(:disabled) { background: #36baad; }
        .publish-top-btn:disabled { opacity: 0.7; cursor: not-allowed; }
        
        .add-more-btn { background: #e0e7ff; color: #3730a3; border: none; padding: 6px 10px; font-size: 10px; font-weight: 800; text-transform: uppercase; border-radius: 4px; cursor: pointer; transition: all 0.2s; }
        .add-more-btn:hover { background: #c7d2fe; }
        
        .credentials-scroll-area { max-height: 55vh; overflow-y: auto; overflow-x: hidden; padding-top: 10px; padding-right: 8px; }
        .cred-entry-box { background: #fff; border: 1px solid #cbd5e1; padding: 16px 12px 12px; border-radius: 4px; margin-bottom: 16px; position: relative; }
        .remove-cred-btn { position: absolute; top: -10px; right: 10px; background: #fee2e2; color: #dc2626; border: 1px solid #fecaca; padding: 2px 6px; font-size: 9px; font-weight: 800; text-transform: uppercase; border-radius: 4px; cursor: pointer; display: flex; align-items: center; gap: 4px; transition: all 0.2s; z-index: 2; }
        .remove-cred-btn:hover { background: #fca5a5; }

        /* --- LEDGER STYLES (COMPACT) --- */
        .ledger-wrapper { width: 100%; } 
        .table-section-title { margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #e2e8f0; }
        .table-section-title h3 { margin: 0; font-size: 12px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; display: flex; align-items: center; gap: 6px; }

        .admin-table-container { background:#fff; border:1px solid #e2e8f0; border-radius:6px; overflow-x:auto; box-shadow: 0 1px 3px rgba(0,0,0,0.02); }
        .table-header { display:grid; grid-template-columns: 2.5fr 1fr 1.5fr 1fr 140px; gap:12px; padding:8px 16px; background:#f8fafc; border-bottom:1px solid #e2e8f0; font-size:10px; font-weight:800; text-transform:uppercase; color:#64748b; letter-spacing:0.05em; min-width: 750px; }
        .table-row { display:grid; grid-template-columns: 2.5fr 1fr 1.5fr 1fr 140px; gap:12px; padding:12px 16px; border-bottom:1px solid #f1f5f9; align-items:center; transition: background 0.2s; min-width: 750px; }
        
        .td-col { font-size:12px; color:#0f172a; font-weight:600; }
        .font-mono { font-family:monospace; font-size:11px; }
        .amount-text { color: #059669; font-weight: 800; font-size: 13px; }
        .date-text { color: #64748b; font-size: 11px; font-weight: 500; }
        
        .status-badge { font-size:9px; font-weight:800; text-transform:uppercase; padding:3px 6px; border-radius:4px; letter-spacing:0.05em; width: fit-content; }
        .bg-green { background:#dcfce7; color:#059669; border: 1px solid #bbf7d0; }
        .bg-red { background:#fee2e2; color:#dc2626; border: 1px solid #fecaca; }

        /* --- ACCORDION & ACTION ROWS --- */
        .group-row { background: #fff; cursor: pointer; border-left: 3px solid transparent; }
        .group-row:hover { background: #f8fafc; border-left-color: #cbd5e1; }
        .group-row.expanded { border-left-color: #000080; background: #f8fafc; }
        
        .group-title { display: flex; align-items: center; gap: 6px; font-weight: 800; color: #0f172a; font-size: 13px; }
        .expand-btn { background: none; border: none; padding: 0; color: #64748b; display: flex; align-items: center; cursor: pointer; }
        
        .stat-badges { display: flex; gap: 4px; }
        
        .child-rows-container { background: #f1f5f9; border-bottom: 1px solid #e2e8f0; padding: 4px 0; }
        .child-row { background: transparent; border-bottom: 1px dashed #cbd5e1; min-height: 40px; padding: 8px 16px; }
        .child-row:last-child { border-bottom: none; }
        .child-row:hover { background: #e2e8f0; }
        
        .child-id { display: flex; align-items: center; gap: 10px; font-family: monospace; font-size: 10px; color: #475569; }
        .item-num { font-weight: 800; color: #94a3b8; background: #e2e8f0; padding: 2px 4px; border-radius: 4px; font-size:9px; }
        .child-auth { font-weight: 700; color: #0f172a; margin-top: 2px; }

        .action-col { display: flex; gap: 6px; align-items: center; justify-content: flex-end; }
        .edit-btn { background: #e0e7ff; color: #3730a3; border: 1px solid #c7d2fe; font-size: 9px; font-weight: 800; text-transform: uppercase; padding: 4px 8px; border-radius: 4px; display: inline-flex; align-items: center; gap: 4px; cursor: pointer; transition: all 0.2s; }
        .edit-btn:hover { background: #c7d2fe; }
        .bulk-del { background: #fee2e2; color: #dc2626; border: 1px solid #fecaca; font-size: 9px; font-weight: 800; text-transform: uppercase; padding: 4px 8px; gap: 4px; border-radius: 4px; cursor: pointer; transition: all 0.2s; display: inline-flex; align-items: center; }
        .bulk-del:hover { background: #fca5a5; }
        .single-del { background: #fff; border: 1px solid #cbd5e1; padding: 2px 6px; border-radius: 4px; color: #94a3b8; cursor: pointer; transition: all 0.2s; }
        .single-del:hover { background: #fee2e2; color: #dc2626; }

        /* --- PREMIUM ALERT MODAL --- */
        .alert-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.7); backdrop-filter: blur(4px); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 24px; }
        .alert-modal { background: #fff; width: 100%; max-width: 360px; border-radius: 8px; padding: 24px; text-align: center; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); animation: popIn 0.2s ease-out; }
        .alert-icon { width: 48px; height: 48px; background: #fee2e2; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; }
        .alert-modal h2 { margin: 0 0 8px; font-size: 18px; font-weight: 900; color: #0f172a; text-transform: uppercase; letter-spacing: -0.02em; }
        .alert-modal p { margin: 0 0 24px; font-size: 13px; color: #64748b; line-height: 1.5; }
        .alert-actions { display: flex; gap: 8px; justify-content: center; }
        .alert-cancel { flex: 1; background: #f1f5f9; color: #475569; border: none; padding: 10px; border-radius: 4px; font-size: 12px; font-weight: 700; text-transform: uppercase; cursor: pointer; transition: background 0.2s; }
        .alert-cancel:hover { background: #e2e8f0; }
        .alert-confirm { flex: 1; background: #dc2626; color: #fff; border: none; padding: 10px; border-radius: 4px; font-size: 12px; font-weight: 700; text-transform: uppercase; cursor: pointer; transition: background 0.2s; }
        .alert-confirm:hover { background: #b91c1c; }

        .tr-skel { height:36px; margin:12px; background:#f1f5f9; border-radius:4px; animation:shimmer 1.5s infinite; }
        .empty-row { padding: 32px; text-align: center; color: #94a3b8; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }

        .pagination-wrap { display:flex; align-items:center; justify-content:center; gap:16px; padding-top:16px; margin-top:12px; border-top:1px solid #e2e8f0; }
        .pagination-wrap :global(.page-link) { display:flex; align-items:center; gap:4px; background:#fff; border:1px solid #cbd5e1; padding:6px 12px; font-size:12px; font-weight:700; color:#0f172a; border-radius:4px; cursor:pointer; transition:all 0.2s; text-decoration:none; }
        .pagination-wrap :global(.page-link.disabled) { opacity:0.5; cursor:not-allowed; background:#f8fafc; }

        @keyframes popIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes shimmer { 0%,100%{opacity:1}50%{opacity:0.5} }

        /* --- MOBILE RESPONSIVE --- */
        @media (max-width: 1100px) {
          .admin-split-layout { flex-direction: column; gap: 32px; }
          .left-panel { flex: none; width: 100%; max-width: 600px; margin: 0 auto; }
          .right-panel { width: 100%; overflow: visible; }
        }
      `}</style>
    </AdminLayout>
  )
}