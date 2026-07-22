// src/pages/storefront.js
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { Search, Filter, ChevronLeft, ChevronRight, SlidersHorizontal, ChevronDown, ChevronUp, FolderTree } from 'lucide-react'
import Layout from '../components/Layout'
import CredentialCard from '../components/CredentialCard'
import CheckoutModal from '../components/CheckoutModal' // <-- ADD THIS
import { supabase } from '../lib/supabase'

const ITEMS_PER_PAGE = 20

// Ensure the dummy data has category slugs so they can be filtered locally
const DUMMY_CREDENTIALS = Array.from({ length: 50 }, (_, i) => ({
  id: `dummy-${i + 1}-${Math.random().toString(36).substr(2, 9)}`,
  title: `Premium Corporate Asset ${i + 1}`,
  price: (Math.floor(Math.random() * 5) + 1) * 499,
  status: i % 4 === 0 ? 'sold' : 'available',
  categories: { name: 'Premium Accounts', slug: 'premium-accounts' }
}));

export default function Storefront() {
  const router = useRouter()
  
  // Data State
  const [credentials, setCredentials] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [checkoutItem, setCheckoutItem] = useState(null)

  // Mobile Toggle State
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  // Local Filter State 
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [category, setCategory] = useState('all') // NEW: Category state
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  // Fetch available categories on mount
  useEffect(() => {
    async function loadCategories() {
      const { data } = await supabase.from('categories').select('name, slug').order('name')
      if (data) setCategories(data)
    }
    loadCategories()
  }, [])

  // Sync URL query to local state
  useEffect(() => {
    if (!router.isReady) return

    setSearch(router.query.search || '')
    setStatus(router.query.status || 'all')
    setCategory(router.query.category || 'all') // NEW: Sync category
    setMinPrice(router.query.min || '')
    setMaxPrice(router.query.max || '')

    fetchCredentials()
  }, [router.isReady, router.query])

  async function fetchCredentials() {
    setLoading(true)
    
    const qSearch = router.query.search || ''
    const qStatus = router.query.status || 'all'
    const qCategory = router.query.category || 'all' // NEW: Read category query
    const qMin = parseFloat(router.query.min)
    const qMax = parseFloat(router.query.max)
    const currentPage = parseInt(router.query.page) || 1

    try {
      // Join the categories table to get the name and slug
      let query = supabase
        .from('credentials')
        .select('id, title, price, status, created_at, categories!inner(name, slug)', { count: 'exact' })

      if (qSearch) query = query.ilike('title', `%${qSearch}%`)
      if (qStatus !== 'all') query = query.eq('status', qStatus)
      if (qCategory !== 'all') query = query.eq('categories.slug', qCategory) // NEW: Filter by category slug
      if (!isNaN(qMin)) query = query.gte('price', qMin)
      if (!isNaN(qMax)) query = query.lte('price', qMax)

      const from = (currentPage - 1) * ITEMS_PER_PAGE
      const to = from + ITEMS_PER_PAGE - 1
      query = query.range(from, to).order('created_at', { ascending: false })

      const { data, error, count } = await query

      if (error) throw error

      setCredentials(data || [])
      setTotalCount(count || 0)
    } catch (error) {
      console.error('Error fetching storefront:', error.message)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = (e) => {
    e?.preventDefault()
    
    const query = { page: 1 } 
    if (search) query.search = search
    if (status !== 'all') query.status = status
    if (category !== 'all') query.category = category // NEW: Add category to URL
    if (minPrice) query.min = minPrice
    if (maxPrice) query.max = maxPrice

    router.push({
      pathname: '/storefront',
      query: query
    }, undefined, { shallow: true })
  }

  // REPLACE your existing handleBuy with this:
  const handleBuy = async (item) => {
    try {
      const res = await fetch('/api/user/profile')
      if (!res.ok) {
        alert('Please login to purchase credentials.')
        router.push('/login?returnUrl=/storefront')
        return
      }
      
      const { user, walletBalance } = await res.json()
      setCheckoutItem({ ...item, user, walletBalance })
      
    } catch (err) {
      console.error('Auth check failed', err)
      router.push('/login')
    }
  }

  // ADD this new function right below handleBuy:
  const handleCheckoutSuccess = (message) => {
    alert(message)
    setCheckoutItem(null)
    fetchCredentials() // Refresh grid to show as sold
  }

  const currentPage = parseInt(router.query.page) || 1

  let displayData = credentials
  let displayTotal = totalCount

  // Dummy fallback logic
  if (!loading && totalCount === 0) {
    let filteredDummy = DUMMY_CREDENTIALS
    
    if (search) filteredDummy = filteredDummy.filter(c => c.title.toLowerCase().includes(search.toLowerCase()))
    if (status !== 'all') filteredDummy = filteredDummy.filter(c => c.status === status)
    if (category !== 'all') filteredDummy = filteredDummy.filter(c => c.categories.slug === category) // NEW: Filter dummy by category
    if (minPrice) filteredDummy = filteredDummy.filter(c => c.price >= parseFloat(minPrice))
    if (maxPrice) filteredDummy = filteredDummy.filter(c => c.price <= parseFloat(maxPrice))

    displayTotal = filteredDummy.length
    const from = (currentPage - 1) * ITEMS_PER_PAGE
    displayData = filteredDummy.slice(from, from + ITEMS_PER_PAGE)
  }

  const totalPages = Math.ceil(displayTotal / ITEMS_PER_PAGE) || 1

  // 1. Calculate the total available and sold for each category from the current data
  const categoryStats = displayData.reduce((acc, item) => {
    const catSlug = item.categories?.slug || 'uncategorized'
    
    if (!acc[catSlug]) {
      acc[catSlug] = { availableCount: 0, soldCount: 0 }
    }
    
    if (item.status === 'available') acc[catSlug].availableCount += 1
    if (item.status === 'sold') acc[catSlug].soldCount += 1
    
    return acc
  }, {})

  // 2. Inject these calculated totals back into each item
  const enrichedData = displayData.map(item => {
    const catSlug = item.categories?.slug || 'uncategorized'
    return {
      ...item,
      categories: {
        ...item.categories,
        availableCount: categoryStats[catSlug].availableCount,
        soldCount: categoryStats[catSlug].soldCount
      }
    }
  })

  return (
    <Layout title="Complete Storefront">
      
      <div className="storefront-header">
        <h1 className="page-title">Credential Directory</h1>
        <p className="page-desc">Browse, filter, and secure exclusive digital assets.</p>
      </div>

      <div className="filter-card">
        <div className="fc-header" onClick={() => setIsFilterOpen(!isFilterOpen)}>
          <div className="fc-header-left">
            <SlidersHorizontal size={16} /> 
            <span>Refine Search</span>
          </div>
          <button type="button" className="mobile-toggle-btn">
            {isFilterOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
        
        <form onSubmit={applyFilters} className={`filter-form ${isFilterOpen ? 'open' : ''}`}>
          
          <div className="input-wrapper search-wrap">
            <span className="icon-left"><Search size={14} /></span>
            <input 
              type="text" 
              placeholder="Search by title..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* NEW: Category Dropdown */}
          <div className="input-wrapper">
            <span className="icon-left"><FolderTree size={14} /></span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat.slug} value={cat.slug}>{cat.name}</option>
              ))}
              {/* Fallback option if database is completely empty */}
              {categories.length === 0 && <option value="premium-accounts">Premium Accounts</option>}
            </select>
            <span className="icon-right">▼</span>
          </div>

          <div className="input-wrapper">
            <span className="icon-left"><Filter size={14} /></span>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="available">Available Only</option>
              <option value="sold">Sold Out</option>
            </select>
            <span className="icon-right">▼</span>
          </div>

          <div className="price-wrapper">
            <div className="input-wrapper">
              <span className="icon-left fw-bold">₹</span>
              <input 
                type="number" 
                placeholder="Min" 
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>
            <span className="price-sep">-</span>
            <div className="input-wrapper">
              <span className="icon-left fw-bold">₹</span>
              <input 
                type="number" 
                placeholder="Max" 
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="apply-btn">Apply Filters</button>
        </form>
      </div>

      <div className="results-meta">
        Showing {(currentPage - 1) * ITEMS_PER_PAGE + (displayData.length > 0 ? 1 : 0)} to {Math.min(currentPage * ITEMS_PER_PAGE, displayTotal)} of {displayTotal} assets
      </div>

      {loading ? (
        <div className="credential-grid">
          {Array(8).fill(0).map((_, i) => <div key={i} className="skel-card" />)}
        </div>
      ) : displayData.length === 0 ? (
        <div className="empty-state">
          No credentials match your current filters. Try broadening your search.
        </div>
      ) : (
        <div className="credential-grid">
  {enrichedData.map(item => (
    <CredentialCard key={item.id} item={item} onBuy={handleBuy} />
  ))}
</div>
      )}

      {totalPages > 1 && (
        <div className="pagination-wrap">
          {currentPage > 1 ? (
            <Link href={{ pathname: '/storefront', query: { ...router.query, page: currentPage - 1 } }} className="page-link">
              <ChevronLeft size={16} /> Prev
            </Link>
          ) : (
            <span className="page-link disabled"><ChevronLeft size={16} /> Prev</span>
          )}
          
          <span className="page-indicator">
            Page <strong>{currentPage}</strong> of {totalPages}
          </span>
          
          {currentPage < totalPages ? (
            <Link href={{ pathname: '/storefront', query: { ...router.query, page: currentPage + 1 } }} className="page-link">
              Next <ChevronRight size={16} />
            </Link>
          ) : (
            <span className="page-link disabled">Next <ChevronRight size={16} /></span>
          )}
        </div>
      )}

      {/* ADD THIS BLOCK RIGHT BEFORE <style jsx> */}
      {checkoutItem && (
        <CheckoutModal 
          item={checkoutItem}
          user={checkoutItem.user}
          walletBalance={checkoutItem.walletBalance}
          onClose={() => setCheckoutItem(null)}
          onSuccess={handleCheckoutSuccess}
        />
      )}

      <style jsx>{`
        .storefront-header { margin-bottom:32px; border-bottom:2px solid #0f172a; padding-bottom:16px; }
        .page-title { margin:0 0 8px; font-size:24px; font-weight:900; color:#0f172a; letter-spacing:-0.02em; text-transform:uppercase; }
        .page-desc { margin:0; font-size:14px; color:#64748b; font-weight:500; }

        .filter-card { background:#fff; border:1px solid #e2e8f0; border-radius:8px; margin-bottom:24px; box-shadow:0 4px 6px -1px rgba(0,0,0,0.02); overflow:hidden; }
        
        /* FC Header */
        .fc-header { display:flex; align-items:center; justify-content:space-between; padding:12px 20px; background:#f8fafc; border-bottom:1px solid #e2e8f0; cursor:default; }
        .fc-header-left { display:flex; align-items:center; gap:8px; font-size:12px; font-weight:800; text-transform:uppercase; color:#0f172a; letter-spacing:0.05em; }
        .mobile-toggle-btn { display:none; background:none; border:none; color:#0f172a; cursor:pointer; padding:0; align-items:center; }
        
        /* Updated Grid for 5 columns */
        .filter-form { display:grid; grid-template-columns:1.5fr 1fr 1fr 1fr auto; gap:12px; padding:20px; align-items:center; }
        
        .input-wrapper { position:relative; width:100%; display:block; }
        .icon-left { position:absolute; left:12px; top:50%; transform:translateY(-50%); display:flex; align-items:center; color:#94a3b8; pointer-events:none; }
        .icon-right { position:absolute; right:12px; top:50%; transform:translateY(-50%); display:flex; align-items:center; color:#94a3b8; pointer-events:none; font-size:10px; }
        .fw-bold { font-weight:800; font-size:13px; color:#64748b; }
        
        .input-wrapper input, .input-wrapper select { display:block; width:100%; box-sizing:border-box; padding:10px 32px 10px 36px; border:1px solid #cbd5e1; border-radius:5px; font-size:13px; font-weight:500; color:#0f172a; outline:none; transition:border-color 0.2s; background:#fff; margin:0; appearance:none; -webkit-appearance:none; }
        .input-wrapper input:focus, .input-wrapper select:focus { border-color:#000080; }
        
        .price-wrapper { display:flex; align-items:center; gap:8px; width:100%; }
        .price-sep { color:#94a3b8; font-weight:700; }
        
        .apply-btn { display:block; width:100%; box-sizing:border-box; background:#000080; color:#fff; border:none; padding:10px 20px; font-size:13px; font-weight:700; border-radius:5px; cursor:pointer; transition:background 0.2s; white-space:nowrap; }
        .apply-btn:hover { background:#36baad; }

        .results-meta { font-size:12px; color:#64748b; font-weight:600; margin-bottom:16px; text-transform:uppercase; letter-spacing:0.05em; }
        .credential-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:24px; margin-bottom:40px; }
        .skel-card { height:200px; background:#e2e8f0; border-radius:8px; animation:shimmer 1.5s ease-in-out infinite; }
        .empty-state { text-align:center; padding:64px; background:#fff; border:1px dashed #cbd5e1; border-radius:8px; font-size:14px; color:#64748b; font-weight:500; }
        
        .pagination-wrap { display:flex; align-items:center; justify-content:center; gap:24px; padding-top:24px; border-top:1px solid #e2e8f0; }
        .pagination-wrap :global(.page-link) { display:flex; align-items:center; gap:6px; background:#fff; border:1px solid #cbd5e1; padding:8px 16px; font-size:13px; font-weight:700; color:#0f172a; border-radius:5px; cursor:pointer; transition:all 0.2s; text-decoration:none; }
        .pagination-wrap :global(.page-link:hover:not(.disabled)) { border-color:#000080; color:#000080; }
        .pagination-wrap :global(.page-link.disabled) { opacity:0.5; cursor:not-allowed; background:#f8fafc; }
        
        .page-indicator { font-size:13px; color:#64748b; }
        .page-indicator strong { color:#0f172a; }

        @keyframes shimmer { 0%,100%{opacity:1}50%{opacity:0.6} }
        
        /* RESPONSIVE */
        @media (max-width: 1024px) {
          .filter-form { grid-template-columns:1fr 1fr; }
          .search-wrap { grid-column:1 / -1; } /* Make search span full width on tablets */
          .apply-btn { grid-column:1 / -1; padding:12px; }
        }
        @media (max-width: 640px) {
          .fc-header { cursor:pointer; }
          .mobile-toggle-btn { display:flex; }
          .filter-form { display:none; grid-template-columns:1fr; border-top:1px solid #e2e8f0; }
          .filter-form.open { display:grid; }
          .search-wrap { grid-column:auto; }
        }
      `}</style>
    </Layout>
  )
}