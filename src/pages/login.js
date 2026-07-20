// src/pages/login.js
import { useState } from 'react'
import { useRouter } from 'next/router'
import { Mail, KeyRound, ArrowRight, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState(1) // 1: Email, 2: OTP
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const router = useRouter()

  const handleSendOtp = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const { error } = await supabase.auth.signInWithOtp({ email })
      if (error) throw error
      setStep(2)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: 'email'
      })
      if (error) throw error
      router.push('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-root">
      <div className="auth-card">
        <div className="auth-header">
          <div className="brand-dot"></div>
          <h2>Client Access</h2>
        </div>

        {error && (
          <div className="auth-error">
            <AlertCircle size={14} /> {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="auth-form">
            <p className="auth-desc">Enter your email to receive a secure login code.</p>
            <div className="input-group">
              <Mail size={16} className="input-icon" />
              <input 
                type="email" 
                placeholder="Work Email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
              />
            </div>
            <button type="submit" disabled={loading} className="auth-btn">
              {loading ? 'Sending...' : 'Send OTP'} <ArrowRight size={14} />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="auth-form">
            <p className="auth-desc">Enter the 6-digit code sent to <strong>{email}</strong>.</p>
            <div className="input-group">
              <KeyRound size={16} className="input-icon" />
              <input 
                type="text" 
                placeholder="000000" 
                value={otp} 
                onChange={(e) => setOtp(e.target.value)} 
                required 
                maxLength={6}
                className="otp-input"
              />
            </div>
            <button type="submit" disabled={loading} className="auth-btn">
              {loading ? 'Verifying...' : 'Secure Login'} <ArrowRight size={14} />
            </button>
            <button type="button" onClick={() => setStep(1)} className="back-btn">
              Use a different email
            </button>
          </form>
        )}
      </div>

      <style jsx>{`
        .auth-root { min-height:100vh; display:flex; align-items:center; justify-content:center; background:#f8fafc; padding:24px; background-image: radial-gradient(#e2e8f0 1px, transparent 1px); background-size: 24px 24px; }
        .auth-card { width:100%; max-width:380px; background:#fff; border:1px solid #e2e8f0; border-radius:8px; padding:32px; box-shadow:0 10px 25px -5px rgba(0,0,0,0.05); }
        .auth-header { display:flex; align-items:center; gap:10px; margin-bottom:24px; border-bottom:2px solid #0f172a; padding-bottom:12px; }
        .brand-dot { width:8px; height:8px; background:#36baad; border-radius:50%; }
        .auth-header h2 { font-size:18px; font-weight:800; margin:0; color:#0f172a; text-transform:uppercase; letter-spacing:0.05em; }
        .auth-desc { font-size:13px; color:#64748b; margin-bottom:20px; line-height:1.5; }
        .auth-error { display:flex; align-items:center; gap:8px; background:#fee2e2; color:#dc2626; padding:10px; font-size:12px; font-weight:600; border-radius:4px; margin-bottom:20px; }
        .input-group { position:relative; margin-bottom:20px; }
        .input-icon { position:absolute; left:12px; top:50%; transform:translateY(-50%); color:#94a3b8; }
        input { width:100%; padding:12px 12px 12px 40px; border:1px solid #e2e8f0; border-radius:4px; font-size:14px; outline:none; transition:border-color 0.2s; }
        input:focus { border-color:#000080; }
        .otp-input { letter-spacing:0.2em; font-weight:700; text-align:center; padding-left:12px; }
        .auth-btn { width:100%; display:flex; align-items:center; justify-content:center; gap:8px; background:#000080; color:#fff; border:none; padding:12px; font-size:14px; font-weight:700; border-radius:4px; cursor:pointer; transition:background 0.2s; }
        .auth-btn:hover:not(:disabled) { background:#36baad; }
        .auth-btn:disabled { opacity:0.7; cursor:not-allowed; }
        .back-btn { width:100%; background:none; border:none; color:#64748b; font-size:12px; margin-top:16px; cursor:pointer; font-weight:600; }
        .back-btn:hover { color:#0f172a; text-decoration:underline; }
      `}</style>
    </div>
  )
}