// src/components/CheckoutModal.js
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { X, Wallet, CreditCard, ShieldCheck, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react'

export default function CheckoutModal({ item, user, walletBalance, onClose, onSuccess }) {
  const router = useRouter()
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState(null)
  
  // NEW STATES: For Wallet Confirmation and Success UI
  const [confirmWallet, setConfirmWallet] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  // Calculate actual amount (handles both single items and bulk selected items)
  const amountToPay = Number(item.finalPrice || item.price)
  // NEW: Extract all selected IDs, fallback to single item.id
  const selectedItemIds = item.selectedCredentials ? item.selectedCredentials.map(c => c.id) : [item.id]
  
  const canUseWallet = walletBalance >= amountToPay
  const remainingBalance = walletBalance - amountToPay

  // Ensure Razorpay script is loaded
  useEffect(() => {
    if (!document.getElementById('razorpay-script')) {
      const script = document.createElement('script')
      script.id = 'razorpay-script'
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.async = true
      document.body.appendChild(script)
    }
  }, [])

  const handleWalletPurchase = async () => {
    setProcessing(true)
    setError(null)
    try {
      const res = await fetch('/api/wallet/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // NEW: Send the array of IDs instead of a single string
        body: JSON.stringify({ itemIds: selectedItemIds, paymentMethod: 'wallet' })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      
      // Show Premium Success UI instead of immediately closing
      setShowSuccess(true)
    } catch (err) {
      setError(err.message)
      setProcessing(false)
    }
  }

  const handleRazorpayPurchase = () => {
    setProcessing(true)
    setError(null)

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: amountToPay * 100,
      currency: 'INR',
      name: 'Corporate Assets',
      description: item.title,
      notes: {
        credentialIds: selectedItemIds.join(',').substring(0, 255), // Store as comma-separated string
        userId: user.id
      },
      
      handler: async function (response) {
        try {
          const res = await fetch('/api/wallet/purchase', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              itemIds: selectedItemIds, // NEW: Send the array of IDs here too
              paymentMethod: 'razorpay',
              razorpay_payment_id: response.razorpay_payment_id
            })
          })
          const data = await res.json()
          if (!res.ok) throw new Error(data.message)
          
          // Show Premium Success UI instead of immediately closing
          setShowSuccess(true)
        } catch (err) {
          setError(err.message)
          setProcessing(false)
        }
      },
      prefill: { email: user?.email },
      theme: { color: '#000080' },
      modal: {
        ondismiss: function() { setProcessing(false) }
      }
    }

    const rzp = new window.Razorpay(options)
    rzp.open()
  }

  const handleFinish = () => {
    onSuccess('Redirecting to your workspace...')
    router.push('/dashboard')
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        
        {/* Only show header if NOT in success state */}
        {!showSuccess && (
          <div className="modal-header">
            <div className="mh-title"><ShieldCheck size={16} /> Secure Checkout</div>
            <button onClick={onClose} className="close-btn" disabled={processing}><X size={18} /></button>
          </div>
        )}

        <div className="modal-body">
          {error && <div className="error-banner"><AlertCircle size={14}/> {error}</div>}

          {showSuccess ? (
            /* --- SUCCESS UI --- */
            <div className="success-view">
              <div className="success-icon-wrap">
                <div className="pulse-ring"></div>
                <CheckCircle size={48} color="#059669" />
              </div>
              <h3 className="sv-title">Payment Successful!</h3>
              <p className="sv-desc">Your transaction is complete. The credentials have been securely added to your asset vault.</p>
              
              <div className="payment-options">
                <button onClick={handleFinish} className="pay-btn wallet-btn">
                  <div className="btn-content">
                    <span>Go to Dashboard</span>
                    <ArrowRight size={16} />
                  </div>
                </button>
              </div>
            </div>

          ) : confirmWallet ? (
            /* --- WALLET CONFIRMATION UI --- */
            <div className="confirm-view">
              <div className="os-label" style={{ textAlign: 'center', marginBottom: '16px' }}>Wallet Confirmation</div>
              
              <div className="wallet-confirm-box">
                <div className="wc-row">
                  <span>Current Balance</span>
                  <span className="fw-bold">₹{walletBalance.toLocaleString('en-IN')}</span>
                </div>
                <div className="wc-row deduct">
                  <span>Amount to Deduct</span>
                  <span className="fw-bold">- ₹{amountToPay.toLocaleString('en-IN')}</span>
                </div>
                <div className="wc-divider"></div>
                <div className="wc-row final">
                  <span>Remaining Balance</span>
                  <span className="fw-bold">₹{remainingBalance.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="payment-options" style={{ marginTop: '24px' }}>
                <button 
                  onClick={handleWalletPurchase} 
                  disabled={processing}
                  className="pay-btn wallet-btn"
                >
                  <div className="btn-content">
                    <ShieldCheck size={16} />
                    <span>{processing ? 'Processing...' : `Confirm & Pay ₹${amountToPay.toLocaleString('en-IN')}`}</span>
                  </div>
                </button>
                <button 
                  onClick={() => setConfirmWallet(false)} 
                  disabled={processing}
                  className="pay-btn cancel-btn"
                >
                  <div className="btn-content">
                    <span>Cancel</span>
                  </div>
                </button>
              </div>
            </div>

          ) : (
            /* --- DEFAULT CHECKOUT UI --- */
            <>
              <div className="order-summary">
                <div className="os-label">Order Summary</div>
                <h3 className="os-title">{item.title}</h3>
                <div className="os-price">₹{amountToPay.toLocaleString('en-IN')}</div>
                {item.selectedQuantity > 1 && (
                  <div className="os-qty-badge">{item.selectedQuantity} Items Selected</div>
                )}
              </div>

              <div className="payment-options">
                <button 
                  onClick={() => setConfirmWallet(true)} 
                  disabled={!canUseWallet || processing}
                  className={`pay-btn wallet-btn ${!canUseWallet ? 'disabled' : ''}`}
                >
                  <div className="btn-content">
                    <Wallet size={16} />
                    <span>Pay via Corporate Wallet</span>
                  </div>
                  <div className="btn-meta">
                    Balance: ₹{walletBalance.toLocaleString('en-IN')}
                    {!canUseWallet && ' (Insufficient)'}
                  </div>
                </button>

                <div className="divider"><span>OR</span></div>

                <button 
                  onClick={handleRazorpayPurchase} 
                  disabled={processing}
                  className="pay-btn rzp-btn"
                >
                  <div className="btn-content">
                    <CreditCard size={16} />
                    <span>Pay via Razorpay</span>
                  </div>
                </button>
              </div>
            </>
          )}

        </div>
      </div>

      <style jsx>{`
        .modal-overlay { position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(15, 23, 42, 0.7); display:flex; align-items:center; justify-content:center; z-index:9999; backdrop-filter:blur(4px); padding:20px; }
        .modal-content { background:#fff; width:100%; max-width:420px; border-radius:8px; overflow:hidden; box-shadow:0 20px 25px -5px rgba(0,0,0,0.1); animation:slideUp 0.3s ease-out; }
        
        .modal-header { display:flex; align-items:center; justify-content:space-between; padding:16px 24px; background:#f8fafc; border-bottom:1px solid #e2e8f0; }
        .mh-title { display:flex; align-items:center; gap:8px; font-size:13px; font-weight:800; text-transform:uppercase; color:#0f172a; letter-spacing:0.05em; }
        .close-btn { background:none; border:none; color:#64748b; cursor:pointer; padding:0; display:flex; transition:color 0.2s; }
        .close-btn:hover:not(:disabled) { color:#dc2626; }
        .close-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .modal-body { padding:24px; }
        
        .error-banner { display:flex; align-items:center; gap:8px; background:#fee2e2; color:#dc2626; padding:12px; font-size:12px; font-weight:600; border-radius:4px; margin-bottom:20px; }
        
        .order-summary { background:#f8fafc; border:1px solid #e2e8f0; padding:20px; border-radius:6px; margin-bottom:24px; text-align:center; position: relative; }
        .os-label { font-size:10px; font-weight:800; text-transform:uppercase; color:#64748b; letter-spacing:0.05em; margin-bottom:8px; }
        .os-title { font-size:16px; font-weight:700; color:#0f172a; margin:0 0 12px; }
        .os-price { font-size:24px; font-weight:900; color:#000080; }
        .os-qty-badge { display: inline-block; background: #e0e7ff; color: #3730a3; font-size: 10px; font-weight: 800; text-transform: uppercase; padding: 4px 8px; border-radius: 4px; margin-top: 8px; }

        /* WALLET CONFIRM BOX */
        .wallet-confirm-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
        .wc-row { display: flex; justify-content: space-between; align-items: center; font-size: 13px; color: #64748b; font-weight: 600; }
        .wc-row.deduct { color: #dc2626; }
        .wc-row.final { font-size: 15px; color: #0f172a; }
        .wc-divider { border-bottom: 1px dashed #cbd5e1; margin: 4px 0; }
        .fw-bold { font-weight: 800; }

        /* SUCCESS VIEW */
        .success-view { text-align: center; padding: 16px 0 0; }
        .success-icon-wrap { position: relative; width: 80px; height: 80px; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; }
        .pulse-ring { position: absolute; inset: 0; border-radius: 50%; background: #dcfce7; animation: pulse 2s infinite; z-index: -1; }
        .sv-title { font-size: 20px; font-weight: 800; color: #0f172a; margin: 0 0 8px; letter-spacing: -0.02em; }
        .sv-desc { font-size: 13px; color: #64748b; line-height: 1.5; margin: 0 0 32px; }

        .payment-options { display:flex; flex-direction:column; gap:16px; }
        
        .pay-btn { display:flex; flex-direction:column; align-items:center; gap:4px; width:100%; padding:16px; border-radius:6px; cursor:pointer; transition:all 0.2s; border:1px solid transparent; }
        .btn-content { display:flex; align-items:center; gap:8px; font-size:14px; font-weight:700; }
        .btn-meta { font-size:11px; font-weight:600; opacity:0.9; }
        
        .wallet-btn { background:#000080; color:#fff; }
        .wallet-btn:hover:not(.disabled) { background:#000066; }
        .wallet-btn.disabled { background:#f1f5f9; color:#94a3b8; border-color:#e2e8f0; cursor:not-allowed; }
        
        .rzp-btn { background:#fff; color:#0f172a; border-color:#cbd5e1; }
        .rzp-btn:hover:not(:disabled) { border-color:#000080; color:#000080; background:#f8fafc; }
        .rzp-btn:disabled { opacity:0.6; cursor:not-allowed; }

        .cancel-btn { background: #fff; border-color: #fecaca; color: #dc2626; }
        .cancel-btn:hover:not(:disabled) { background: #fee2e2; }

        .divider { display:flex; align-items:center; text-align:center; margin:8px 0; }
        .divider::before, .divider::after { content:''; flex:1; border-bottom:1px solid #e2e8f0; }
        .divider span { padding:0 10px; color:#94a3b8; font-size:10px; font-weight:800; letter-spacing:0.05em; }

        @keyframes slideUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulse { 0% { transform: scale(0.8); opacity: 1; } 100% { transform: scale(1.4); opacity: 0; } }
      `}</style>
    </div>
  )
}