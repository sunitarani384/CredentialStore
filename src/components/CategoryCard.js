import { FolderTree, CheckCircle, Package } from 'lucide-react'

export default function CategoryCard({ category, totalAvailable, totalSold }) {
  return (
    <div className="cat-card">
      <div className="cat-header">
        <FolderTree size={18} color="#000080" />
        <h3 className="cat-title">{category.name}</h3>
      </div>
      
      <div className="cat-stats">
        <div className="stat-box available">
          <Package size={14} />
          <div className="stat-data">
            <span className="stat-num">{totalAvailable}</span>
            <span className="stat-label">Available</span>
          </div>
        </div>
        
        <div className="stat-box sold">
          <CheckCircle size={14} />
          <div className="stat-data">
            <span className="stat-num">{totalSold}</span>
            <span className="stat-label">Sold</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        .cat-card { background:#fff; border:1px solid #e2e8f0; border-radius:8px; padding:20px; transition:box-shadow 0.2s, border-color 0.2s; cursor:pointer; }
        .cat-card:hover { border-color:#36baad; box-shadow:0 4px 12px rgba(0,0,0,0.05); }
        
        .cat-header { display:flex; align-items:center; gap:10px; margin-bottom:16px; border-bottom:1px solid #f1f5f9; padding-bottom:12px; }
        .cat-title { font-size:16px; font-weight:800; color:#0f172a; margin:0; }
        
        .cat-stats { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
        
        .stat-box { display:flex; align-items:center; gap:10px; padding:12px; border-radius:6px; }
        .stat-box.available { background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe; }
        .stat-box.sold { background:#f1f5f9; color:#64748b; border:1px solid #e2e8f0; }
        
        .stat-data { display:flex; flex-direction:column; }
        .stat-num { font-size:18px; font-weight:900; line-height:1; margin-bottom:2px; }
        .stat-label { font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; }
      `}</style>
    </div>
  )
}