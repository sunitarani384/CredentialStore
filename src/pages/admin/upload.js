// src/pages/admin/upload.js
import { useState, useEffect } from 'react'
import { PlusCircle, Save, FolderTree } from 'lucide-react'
import AdminLayout from '../../components/AdminLayout'
import { supabase } from '../../lib/supabase'

export default function AdminUpload() {
  const [formData, setFormData] = useState({ title: '', username: '', password: '', price: '', category_id: '' })
  const [categories, setCategories] = useState([])
  const [status, setStatus] = useState({ type: '', msg: '' })
  const [loading, setLoading] = useState(false)

  // Fetch categories on component mount
  useEffect(() => {
    async function fetchCategories() {
      const { data } = await supabase.from('categories').select('*').order('name')
      if (data) setCategories(data)
    }
    fetchCategories()
  }, [])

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
    } catch (err) {
      setStatus({ type: 'error', msg: err.message })
    } finally {
      setLoading(false)
    }
  }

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
      `}</style>
    </AdminLayout>
  )
}