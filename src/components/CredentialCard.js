// src/components/CredentialCard.js
import { Lock, ShoppingCart, FolderTree, Package, CheckCircle } from 'lucide-react'

export default function CredentialCard({ item, onBuy }) {
  const isAvailable = item.status === 'available'
  const categoryName = item.categories?.name || 'Uncategorized'
  
  // Safely fallback to 1 available and 0 sold if the parent component hasn't passed the counts yet
  const availableCount = item.categories?.availableCount || (isAvailable ? 1 : 0)
  const soldCount = item.categories?.soldCount || (!isAvailable ? 1 : 0)

  return (
    <div className={`cred-card ${isAvailable ? 'available' : 'sold'}`}>
      <div className="cc-header">
        <div className="cc-header-text">
          <span className="cc-category">
            <FolderTree size={10} /> {categoryName}
          </span>
          <h3 className="cc-title">{item.title}</h3>
        </div>
        <span className={`cc-badge ${isAvailable ? 'bg-green' : 'bg-red'}`}>
          {isAvailable ? 'Available' : 'Sold'}
        </span>
      </div>
      
      <div className="cc-body">
        {/* Only show category stats if the item is available */}
        {isAvailable && (
          <div className="cc-category-stats">
            <div className="stat-highlight available-stat" title="Total available in this category">
              <Package size={12} />
              <span>{availableCount} Available</span>
            </div>
            <div className="stat-highlight sold-stat" title="Total sold in this category">
              <CheckCircle size={12} />
              <span>{soldCount} Sold</span>
            </div>
          </div>
        )}

        {!isAvailable && (
          <div className="cc-sold-msg">
            <Lock size={14} /> This item has been securely purchased.
          </div>
        )}
      </div>

      <div className="cc-footer">
        <div className="cc-price">₹{item.price}</div>
        <button 
          className="cc-action" 
          disabled={!isAvailable}
          onClick={() => onBuy(item)}
        >
          <ShoppingCart size={14} />
          {isAvailable ? 'Secure Checkout' : 'Unavailable'}
        </button>
      </div>

      <style jsx>{`
        .cred-card { background:#fff; border:1px solid #e2e8f0; border-radius:8px; display:flex; flex-direction:column; overflow:hidden; transition:border-color 0.2s; }
        .cred-card.available:hover { border-color:#36baad; }
        .cred-card.sold { opacity:0.7; background:#f8fafc; }
        .cc-header { display:flex; align-items:flex-start; justify-content:space-between; padding:16px; border-bottom:1px solid #f1f5f9; }
        .cc-title { font-size:14px; font-weight:700; color:#0f172a; margin:0; line-height:1.3; }
        .cc-badge { font-size:10px; font-weight:800; text-transform:uppercase; letter-spacing:0.05em; padding:4px 8px; border-radius:4px; height:fit-content; }
        .bg-green { background:#dcfce7; color:#059669; }
        .bg-red { background:#fee2e2; color:#dc2626; }
        .cc-body { padding:16px; flex:1; display:flex; flex-direction:column; gap:12px; }
        
        /* New Category Stats UI */
        .cc-category-stats { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
        .stat-highlight { display:flex; align-items:center; gap:4px; font-size:11px; font-weight:800; padding:6px 10px; border-radius:4px; text-transform:uppercase; letter-spacing:0.05em; }
        /* Replace these two lines in your CredentialCard.js <style jsx> block */
.available-stat { color:#059669; background:#dcfce7; border:1px solid #bbf7d0; }
.sold-stat { color:#dc2626; background:#fee2e2; border:1px solid #fecaca; }

        .cc-sold-msg { display:flex; align-items:center; gap:6px; font-size:12px; color:#64748b; font-family:monospace; }
        .cc-footer { display:flex; align-items:center; justify-content:space-between; padding:16px; background:#f8fafc; border-top:1px solid #e2e8f0; }
        .cc-price { font-size:18px; font-weight:900; color:#000080; }
        .cc-action { display:flex; align-items:center; gap:6px; background:#000080; color:#fff; border:none; padding:8px 16px; font-size:12px; font-weight:700; border-radius:5px; cursor:pointer; transition:background 0.2s; }
        .cc-action:hover:not(:disabled) { background:#36baad; }
        .cc-action:disabled { background:#94a3b8; cursor:not-allowed; }
        .cc-header-text { display:flex; flex-direction:column; gap:6px; }
        .cc-category { display:flex; align-items:center; gap:4px; font-size:10px; font-weight:800; color:#64748b; text-transform:uppercase; letter-spacing:0.05em; }
      `}</style>
    </div>
  )
}