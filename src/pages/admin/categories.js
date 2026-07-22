// src/pages/admin/categories.js
import { useState, useEffect } from 'react'
import { PlusCircle, FolderTree } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { supabase } from '../../lib/supabase'

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [newCategory, setNewCategory] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState({ type: '', msg: '' })

  useEffect(() => {
    fetchCategories()
  }, [])

  async function fetchCategories() {
    const { data, error } = await supabase.from('categories').select('*').order('created_at', { ascending: false })
    if (!error && data) {
      setCategories(data)
    }
  }

  const handleAddCategory = async (e) => {
    e.preventDefault()
    if (!newCategory.trim()) return

    setLoading(true)
    setStatus({ type: '', msg: '' })

    // Generate a simple slug (e.g. "Design Assets" -> "design-assets")
    const slug = newCategory.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')

    try {
      const { error } = await supabase.from('categories').insert([{ name: newCategory.trim(), slug }])
      if (error) throw error
      
      setStatus({ type: 'success', msg: 'Category added successfully.' })
      setNewCategory('')
      fetchCategories() // Refresh list
    } catch (err) {
      setStatus({ type: 'error', msg: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AdminLayout title="Manage Categories">
      <div className="categories-container">
        
        {/* Add New Category Form */}
        <div className="form-card">
          <div className="fc-header">
            <h3 className="section-title"><PlusCircle size={14}/> Create New Category</h3>
          </div>
          <div className="fc-body">
            {status.msg && <div className={`status-banner ${status.type}`}>{status.msg}</div>}
            
            <form onSubmit={handleAddCategory} className="add-form">
              <div className="input-group">
                <input 
                  type="text" 
                  placeholder="e.g. Design Assets, Software Licenses..." 
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  required 
                />
                <button type="submit" disabled={loading}>
                  {loading ? 'Adding...' : 'Add Category'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* List Existing Categories */}
        <div className="list-card">
          <div className="fc-header">
            <h3 className="section-title"><FolderTree size={14}/> Active Categories</h3>
          </div>
          <div className="list-body">
            {categories.length === 0 ? (
              <div className="empty-state">No categories found. Add one above.</div>
            ) : (
              <div className="cat-table">
                <div className="cat-th">
                  <span>Name</span>
                  <span>Slug</span>
                  <span>Added</span>
                </div>
                {categories.map(cat => (
                  <div key={cat.id} className="cat-tr">
                    <span className="cat-name">{cat.name}</span>
                    <span className="cat-slug">{cat.slug}</span>
                    <span className="cat-date">{new Date(cat.created_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      <style jsx>{`
        .categories-container { max-width:800px; display:flex; flex-direction:column; gap:24px; }
        
        .form-card, .list-card { background:#fff; border:1px solid #e2e8f0; border-radius:8px; overflow:hidden; }
        .fc-header { padding:16px 24px; background:#f8fafc; border-bottom:1px solid #e2e8f0; }
        .section-title { display:flex; align-items:center; gap:8px; margin:0; font-size:12px; font-weight:800; text-transform:uppercase; color:#0f172a; letter-spacing:0.05em; }
        .fc-body, .list-body { padding:24px; }
        
        .status-banner { padding:12px 16px; border-radius:4px; font-size:13px; font-weight:600; margin-bottom:16px; }
        .status-banner.success { background:#dcfce7; color:#059669; border:1px solid #bbf7d0; }
        .status-banner.error { background:#fee2e2; color:#dc2626; border:1px solid #fecaca; }
        
        .add-form .input-group { display:flex; gap:12px; }
        .add-form input { flex:1; padding:10px 16px; border:1px solid #cbd5e1; border-radius:5px; font-size:14px; outline:none; transition:border-color 0.2s; }
        .add-form input:focus { border-color:#000080; }
        .add-form button { background:#000080; color:#fff; border:none; padding:10px 24px; font-size:13px; font-weight:700; border-radius:5px; cursor:pointer; transition:background 0.2s; white-space:nowrap; }
        .add-form button:hover:not(:disabled) { background:#36baad; }
        .add-form button:disabled { opacity:0.7; cursor:not-allowed; }
        
        .cat-table { display:flex; flex-direction:column; }
        .cat-th { display:grid; grid-template-columns: 2fr 2fr 1fr; gap:16px; padding:0 0 12px 0; border-bottom:2px solid #e2e8f0; font-size:11px; font-weight:800; text-transform:uppercase; color:#64748b; letter-spacing:0.05em; }
        .cat-tr { display:grid; grid-template-columns: 2fr 2fr 1fr; gap:16px; padding:12px 0; border-bottom:1px solid #f1f5f9; align-items:center; }
        .cat-tr:last-child { border-bottom:none; }
        
        .cat-name { font-size:14px; font-weight:700; color:#0f172a; }
        .cat-slug { font-size:12px; font-family:monospace; color:#64748b; background:#f8fafc; padding:4px 8px; border-radius:4px; width:fit-content; }
        .cat-date { font-size:12px; color:#94a3b8; font-family:monospace; }
        
        .empty-state { text-align:center; padding:32px; background:#f8fafc; border:1px dashed #cbd5e1; border-radius:6px; font-size:13px; color:#64748b; }
      `}</style>
    </AdminLayout>
  )
}