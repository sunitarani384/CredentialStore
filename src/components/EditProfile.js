// src/components/EditProfile.js
import { useState, useEffect } from 'react'
import { Shield, KeyRound, CheckCircle, User, MapPin, Building, AlertCircle, Phone } from 'lucide-react'

export default function EditProfile({ user }) {
  // Profile State
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(null)

  // Form Fields
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'India'
  })

  // Security State
  const [passLoading, setPassLoading] = useState(false)

  // Populate data on load
  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.full_name || '',
        phone: user.billing_details?.phone || '',
        address: user.billing_details?.address || '',
        city: user.billing_details?.city || '',
        state: user.billing_details?.state || '',
        zip: user.billing_details?.zip || '',
        country: user.billing_details?.country || 'India'
      })
    }
  }, [user])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const payload = {
        fullName: formData.fullName,
        billingDetails: {
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zip: formData.zip,
          country: formData.country
        }
      }

      const res = await fetch('/api/user/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!res.ok) throw new Error('Failed to save profile')
      
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordUpdate = (e) => {
    e.preventDefault()
    setPassLoading(true)
    setTimeout(() => {
      setPassLoading(false)
      alert('Password update flow to be integrated.')
    }, 1000)
  }

  return (
    <div className="tab-panel">
      <div className="panel-header">
        <h2>Corporate Profile</h2>
        <p>Manage your account settings, billing information, and security credentials.</p>
      </div>

      <div className="panel-body">
        {/* --- SECTION 1: IDENTITY & BILLING --- */}
        <form onSubmit={handleProfileSave} className="profile-form">
          
          {error && <div className="alert-banner error"><AlertCircle size={14}/> {error}</div>}
          {success && <div className="alert-banner success"><CheckCircle size={14}/> Profile details saved successfully.</div>}

          <div className="section-title">
            <User size={16} /> Identity Information
          </div>
          
          <div className="input-group full-width" style={{ marginBottom: '20px' }}>
            <label>Account Email (Read Only)</label>
            <div className="input-with-icon">
              <span className="input-icon">
                <Shield size={14} color="#059669" />
              </span>
              <input type="email" value={user?.email || ''} disabled className="disabled-input" />
            </div>
          </div>

          <div className="form-grid">
            <div className="input-group">
              <label>Full Legal Name</label>
              <input 
                type="text" name="fullName" 
                placeholder="e.g. Kajal Sharma" 
                value={formData.fullName} onChange={handleChange} required 
              />
            </div>
            <div className="input-group">
              <label>WhatsApp / Phone</label>
              <div className="input-with-icon">
                <span className="input-icon">
                  <Phone size={14} color="#64748b" />
                </span>
                <input 
                  type="tel" name="phone" 
                  placeholder="+91 98765 43210" 
                  value={formData.phone} onChange={handleChange} 
                />
              </div>
            </div>
          </div>

          <div className="section-title mt-4">
            <MapPin size={16} /> Billing Address Details
          </div>

          <div className="input-group full-width">
            <label>Street Address</label>
            <input 
              type="text" name="address" 
              placeholder="Building, Street, Landmark" 
              value={formData.address} onChange={handleChange} 
            />
          </div>

          <div className="form-grid three-col">
            <div className="input-group">
              <label>City / District</label>
              <input type="text" name="city" value={formData.city} onChange={handleChange} />
            </div>
            <div className="input-group">
              <label>State / Province</label>
              <input type="text" name="state" value={formData.state} onChange={handleChange} />
            </div>
            <div className="input-group">
              <label>Postal Code (ZIP)</label>
              <input type="text" name="zip" value={formData.zip} onChange={handleChange} />
            </div>
          </div>

          <div className="form-grid">
            <div className="input-group">
              <label>Country</label>
              <div className="input-with-icon">
                <span className="input-icon">
                  <Building size={14} color="#64748b" />
                </span>
                <select name="country" value={formData.country} onChange={handleChange}>
                  <option value="India">India</option>
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="United Arab Emirates">United Arab Emirates</option>
                  <option value="Australia">Australia</option>
                </select>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" disabled={loading} className="save-btn primary-btn">
              {loading ? 'Saving...' : 'Save Profile Details'}
            </button>
          </div>
        </form>

        <hr className="divider" />

        {/* --- SECTION 2: SECURITY --- */}
        <form onSubmit={handlePasswordUpdate} className="security-form">
          <div className="section-title">
            <KeyRound size={16} /> Authentication & Security
          </div>
          
          <div className="form-grid">
            <div className="input-group">
              <label>New Password</label>
              <input type="password" placeholder="Enter new password" required />
            </div>
            <div className="input-group">
              <label>Confirm Password</label>
              <input type="password" placeholder="Confirm new password" required />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" disabled={passLoading} className="save-btn outline-btn">
              {passLoading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>

      <style jsx>{`
        .tab-panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); }
        .panel-header { padding: 24px; border-bottom: 1px solid #e2e8f0; background: #f8fafc; }
        .panel-header h2 { margin: 0 0 4px; font-size: 16px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; }
        .panel-header p { margin: 0; font-size: 12px; color: #64748b; }
        
        .panel-body { padding: 32px 24px; max-width: 800px; }
        
        .alert-banner { display: flex; align-items: center; gap: 8px; padding: 12px 16px; border-radius: 4px; font-size: 12px; font-weight: 600; margin-bottom: 24px; }
        .alert-banner.error { background: #fee2e2; color: #dc2626; border: 1px solid #fecaca; }
        .alert-banner.success { background: #dcfce7; color: #059669; border: 1px solid #bbf7d0; }

        .section-title { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 20px; padding-bottom: 8px; border-bottom: 1px solid #f1f5f9; }
        .mt-4 { margin-top: 32px; }

        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
        .form-grid.three-col { grid-template-columns: 1fr 1fr 1fr; }
        
        .input-group { display: flex; flex-direction: column; gap: 8px; }
        .input-group.full-width { margin-bottom: 20px; }
        .input-group label { font-size: 11px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
        
        .input-group input, .input-group select { width: 100%; box-sizing: border-box; padding: 12px; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 13px; font-weight: 500; color: #0f172a; outline: none; transition: border-color 0.2s; background: #fff; }
        .input-group input:focus, .input-group select:focus { border-color: #000080; }
        
        .input-with-icon { position: relative; }
        .input-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); pointer-events: none; display: flex; align-items: center; justify-content: center; }
        .input-with-icon input, .input-with-icon select { padding-left: 36px; }
        
        .disabled-input { background: #f8fafc !important; color: #94a3b8 !important; cursor: not-allowed; border-color: #e2e8f0 !important; font-family: monospace; }
        
        .form-actions { display: flex; justify-content: flex-end; margin-top: 24px; }
        .save-btn { display: flex; align-items: center; justify-content: center; gap: 8px; border: none; padding: 12px 24px; font-size: 12px; font-weight: 700; border-radius: 4px; cursor: pointer; transition: all 0.2s; text-transform: uppercase; letter-spacing: 0.05em; }
        .primary-btn { background: #000080; color: #fff; }
        .primary-btn:hover:not(:disabled) { background: #36baad; }
        .outline-btn { background: #fff; color: #0f172a; border: 1px solid #cbd5e1; }
        .outline-btn:hover:not(:disabled) { border-color: #000080; color: #000080; background: #f8fafc; }
        .save-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .divider { border: none; border-top: 1px solid #e2e8f0; margin: 40px 0; }
        .security-form { background: #fafafa; padding: 24px; border-radius: 8px; border: 1px solid #f1f5f9; }

        /* MOBILE RESPONSIVE */
        @media (max-width: 640px) {
          .form-grid { grid-template-columns: 1fr; gap: 16px; }
          .form-grid.three-col { grid-template-columns: 1fr; }
          .form-actions { justify-content: stretch; }
          .save-btn { width: 100%; }
        }
      `}</style>
    </div>
  )
}