// src/components/CredentialCard.js
import { useState } from 'react'
import { Lock, ShoppingCart, FolderTree, Package, CheckCircle, X, CheckSquare, Square } from 'lucide-react'

export default function CredentialCard({ item, onBuy }) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedIds, setSelectedIds] = useState([])

  // --- DATA GROUPING LOGIC ---
  // Strict filter to ensure only 'available' credentials ever appear in the checkout popup
  const rawItems = item.availableList || [item]
  const availableItems = rawItems.filter(i => i.status === 'available')
  
  const availableCount = item.availableCount !== undefined ? item.availableCount : availableItems.length
  const soldCount = item.soldCount !== undefined ? item.soldCount : (item.status !== 'available' ? 1 : 0)
  
  const isAvailable = availableCount > 0
  const categoryName = item.categoryName || item.categories?.name || 'Uncategorized'
  const basePrice = parseFloat(item.price || 0)

  // --- HANDLERS ---
  const handleToggle = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  const handleSelectAll = () => {
    if (selectedIds.length === availableItems.length) {
      setSelectedIds([]) // Deselect all
    } else {
      setSelectedIds(availableItems.map(i => i.id)) // Select all
    }
  }

  const handleCheckout = () => {
    const selectedCredentials = availableItems.filter(c => selectedIds.includes(c.id))
    const finalPrice = (selectedIds.length * basePrice).toFixed(2)
    
    onBuy({ 
      ...item, 
      selectedCredentials, // Passes the array of chosen DB items to the parent
      selectedQuantity: selectedIds.length, 
      finalPrice 
    })
    setIsModalOpen(false)
    setSelectedIds([]) // Reset for next time
  }

  return (
    <>
      <div className={`cred-card ${isAvailable ? 'available' : 'sold'}`}>
        <div className="cc-header">
          <div className="cc-header-text">
            <span className="cc-category">
              <FolderTree size={10} /> {categoryName}
            </span>
            <h3 className="cc-title">{item.title}</h3>
          </div>
          <span className={`cc-badge ${isAvailable ? 'bg-green' : 'bg-red'}`}>
            {isAvailable ? 'Available' : 'Sold Out'}
          </span>
        </div>
        
        <div className="cc-body">
          <div className="cc-category-stats">
            <div className={`stat-highlight ${isAvailable ? 'available-stat' : 'empty-stat'}`} title="Total available">
              <Package size={12} />
              <span>{availableCount} Available</span>
            </div>
            <div className="stat-highlight sold-stat" title="Total sold">
              <CheckCircle size={12} />
              <span>{soldCount} Sold</span>
            </div>
          </div>

          {!isAvailable && (
            <div className="cc-sold-msg">
              <Lock size={14} /> All assets in this group are sold.
            </div>
          )}
        </div>

        <div className="cc-footer">
          <div className="price-qty-wrap">
            <span className="price-label">Base Price</span>
            <div className="cc-price">₹{basePrice.toFixed(2)}</div>
          </div>

          <button 
            className="cc-action" 
            disabled={!isAvailable}
            onClick={() => setIsModalOpen(true)}
          >
            <ShoppingCart size={14} />
            {isAvailable ? 'Select & Buy' : 'Unavailable'}
          </button>
        </div>
      </div>

      {/* --- CREDENTIAL SELECTION MODAL --- */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="selection-modal" onClick={e => e.stopPropagation()}>
            
            <div className="sm-header">
              <div>
                <h2>Select Credentials</h2>
                <p>{item.title}</p>
              </div>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}><X size={20}/></button>
            </div>

            <div className="sm-controls">
              <button className="select-all-btn" onClick={handleSelectAll}>
                {selectedIds.length === availableItems.length ? 'Deselect All' : 'Select All'}
              </button>
              <span className="selected-count">{selectedIds.length} Selected</span>
            </div>

            <div className="sm-list">
              {availableItems.map((cred) => {
                const isSelected = selectedIds.includes(cred.id)
                return (
                  <div 
                    key={cred.id} 
                    className={`cred-row ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleToggle(cred.id)}
                  >
                    <div className="cr-left">
                      {isSelected ? <CheckSquare size={18} className="chk on" /> : <Square size={18} className="chk off" />}
                      <div className="cr-details">
                        <span className="cr-uid">UID: {cred.id.split('-')[0].toUpperCase()}</span>
                        <span className="cr-hidden"><Lock size={10}/> Credentials secured</span>
                      </div>
                    </div>
                    <div className="cr-price">₹{basePrice.toFixed(2)}</div>
                  </div>
                )
              })}
            </div>

            <div className="sm-footer">
              <div className="sm-total">
                <span>Total Calculated Price</span>
                <div className="sm-total-amt">₹{(selectedIds.length * basePrice).toFixed(2)}</div>
              </div>
              <button 
                className="checkout-btn" 
                disabled={selectedIds.length === 0}
                onClick={handleCheckout}
              >
                Proceed to Checkout ({selectedIds.length})
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        /* MAIN CARD STYLES */
        .cred-card { background:#fff; border:1px solid #e2e8f0; border-radius:8px; display:flex; flex-direction:column; overflow:hidden; transition:all 0.2s; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
        .cred-card.available:hover { border-color:#36baad;  box-shadow: 0 10px 15px -3px rgba(0,0,0,0.08); }
        .cred-card.sold { opacity:0.8; background:#f8fafc; }
        
        .cc-header { display:flex; align-items:flex-start; justify-content:space-between; padding:16px; border-bottom:1px solid #f1f5f9; }
        .cc-header-text { display:flex; flex-direction:column; gap:6px; }
        .cc-category { display:flex; align-items:center; gap:4px; font-size:10px; font-weight:800; color:#64748b; text-transform:uppercase; letter-spacing:0.05em; }
        .cc-title { font-size:15px; font-weight:800; color:#0f172a; margin:0; line-height:1.3; }
        
        .cc-badge { font-size:10px; font-weight:800; text-transform:uppercase; letter-spacing:0.05em; padding:4px 8px; border-radius:4px; height:fit-content; }
        .bg-green { background:#dcfce7; color:#059669; border: 1px solid #bbf7d0; }
        .bg-red { background:#fee2e2; color:#dc2626; border: 1px solid #fecaca; }
        
        .cc-body { padding:16px; flex:1; display:flex; flex-direction:column; gap:12px; }
        .cc-category-stats { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
        .stat-highlight { display:flex; align-items:center; gap:4px; font-size:11px; font-weight:800; padding:6px 10px; border-radius:4px; text-transform:uppercase; letter-spacing:0.05em; }
        .available-stat { color:#059669; background:#dcfce7; border:1px solid #bbf7d0; }
        .empty-stat { color:#64748b; background:#f1f5f9; border:1px solid #e2e8f0; }
        .sold-stat { color:#dc2626; background:#fee2e2; border:1px solid #fecaca; }
        .cc-sold-msg { display:flex; align-items:center; gap:6px; font-size:12px; color:#64748b; font-family:monospace; margin-top: 8px; }
        
        .cc-footer { display:flex; align-items:center; justify-content:space-between; padding:16px; background:#f8fafc; border-top:1px solid #e2e8f0; }
        .price-qty-wrap { display: flex; flex-direction: column; gap: 2px; }
        .price-label { font-size: 10px; font-weight: 800; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; }
        .cc-price { font-size:20px; font-weight:900; color:#000080; line-height: 1; }
        
        .cc-action { display:flex; align-items:center; gap:6px; background:#000080; color:#fff; border:none; padding:10px 16px; font-size:12px; font-weight:700; border-radius:6px; cursor:pointer; transition:background 0.2s; text-transform: uppercase; letter-spacing: 0.05em; }
        .cc-action:hover:not(:disabled) { background:#36baad; }
        .cc-action:disabled { background:#94a3b8; cursor:not-allowed; }

        /* --- SELECTION MODAL STYLES --- */
        .modal-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(15, 23, 42, 0.7); backdrop-filter: blur(4px); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 24px; }
        .selection-modal { background: #fff; width: 100%; max-width: 500px; border-radius: 12px; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); display: flex; flex-direction: column; max-height: 90vh; }
        
        .sm-header { display: flex; justify-content: space-between; align-items: flex-start; padding: 20px 24px; border-bottom: 1px solid #e2e8f0; background: #f8fafc; flex-shrink: 0; }
        .sm-header h2 { margin: 0 0 4px; font-size: 18px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: -0.02em; }
        .sm-header p { margin: 0; font-size: 13px; color: #64748b; font-weight: 600; }
        .close-btn { background: none; border: none; color: #64748b; cursor: pointer; padding: 4px; border-radius: 4px; transition: all 0.2s; }
        .close-btn:hover { background: #e2e8f0; color: #0f172a; }

        .sm-controls { display: flex; justify-content: space-between; align-items: center; padding: 12px 24px; background: #fff; border-bottom: 1px solid #e2e8f0; flex-shrink: 0; }
        .select-all-btn { background: #f1f5f9; border: 1px solid #cbd5e1; color: #475569; padding: 6px 12px; border-radius: 4px; font-size: 11px; font-weight: 700; text-transform: uppercase; cursor: pointer; transition: all 0.2s; }
        .select-all-btn:hover { background: #e2e8f0; color: #0f172a; border-color: #94a3b8; }
        .selected-count { font-size: 12px; font-weight: 800; color: #000080; background: #e0e7ff; padding: 4px 10px; border-radius: 12px; }

        .sm-list { flex: 1 1 auto; overflow-y: auto; padding: 12px 24px; display: flex; flex-direction: column; gap: 8px; background: #f8fafc; max-height: 50vh; overscroll-behavior: contain; }
        .cred-row { display: flex; justify-content: space-between; align-items: center; background: #fff; padding: 12px 16px; border: 1px solid #e2e8f0; border-radius: 8px; cursor: pointer; transition: all 0.2s; }
        .cred-row:hover { border-color: #cbd5e1; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
        .cred-row.selected { border-color: #36baad; background: #f0fdfa; box-shadow: 0 4px 6px -1px rgba(20, 184, 166, 0.1); }
        
        .cr-left { display: flex; align-items: center; gap: 12px; }
        .chk { color: #cbd5e1; transition: color 0.2s; }
        .chk.on { color: #36baad; }
        .cr-details { display: flex; flex-direction: column; gap: 2px; }
        .cr-uid { font-size: 13px; font-weight: 700; color: #0f172a; font-family: monospace; }
        .cr-hidden { font-size: 10px; color: #94a3b8; display: flex; align-items: center; gap: 4px; font-weight: 600; text-transform: uppercase; }
        .cr-price { font-size: 14px; font-weight: 800; color: #0f172a; }

        .sm-footer { padding: 20px 24px; background: #fff; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; }
        .sm-total { display: flex; flex-direction: column; gap: 4px; }
        .sm-total span { font-size: 11px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
        .sm-total-amt { font-size: 24px; font-weight: 900; color: #000080; line-height: 1; }
        
        .checkout-btn { background: #000080; color: #fff; border: none; padding: 12px 24px; border-radius: 6px; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; cursor: pointer; transition: background 0.2s; }
        .checkout-btn:hover:not(:disabled) { background: #36baad; }
        .checkout-btn:disabled { opacity: 0.5; cursor: not-allowed; }
      `}</style>
    </>
  )
}