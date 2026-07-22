// src/pages/login.js
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { Mail, KeyRound, ArrowRight, AlertCircle, Lock, UserPlus, LogIn } from 'lucide-react'

export default function Login() {
  const router = useRouter()
  
  const [mode, setMode] = useState('LOGIN') // LOGIN | SIGNUP | FORGOT | VERIFY_SIGNUP | VERIFY_FORGOT | UPDATE_PASSWORD
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [msg, setMsg] = useState(null)

  useEffect(() => {
    setError(null)
    setMsg(null)
    setOtp('')
  }, [mode])

  const handleSuccess = () => {
    router.push(router.query.returnUrl || '/dashboard')
  }

  const callApi = async (action, payload = {}) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, email, password, otp, ...payload })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    try {
      await callApi('LOGIN')
      handleSuccess()
    } catch (e) {}
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    try {
      await callApi('SIGNUP')
      setMode('VERIFY_SIGNUP')
      setMsg(`An OTP has been sent to ${email}.`)
    } catch (e) {}
  }

  const handleForgot = async (e) => {
    e.preventDefault()
    try {
      await callApi('FORGOT')
      setMode('VERIFY_FORGOT')
      setMsg(`A password reset OTP has been sent to ${email}.`)
    } catch (e) {}
  }

  const handleVerifyOtp = async (e, type) => {
    e.preventDefault()
    try {
      await callApi('VERIFY_OTP')
      if (type === 'signup') handleSuccess()
      if (type === 'recovery') {
        setMode('UPDATE_PASSWORD')
        setMsg('Authentication successful. Please enter your new password.')
      }
    } catch (e) {}
  }

  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    try {
      await callApi('RESET_PASSWORD')
      setMode('LOGIN')
      setMsg('Password updated. You can now log in.')
    } catch (e) {}
  }

  return (
    <div className="auth-root">
      <div className="auth-card">
        
        <div className="auth-header">
          <div className="brand-dot"></div>
          <h2>
            {mode === 'LOGIN' && 'Client Login'}
            {mode === 'SIGNUP' && 'Create Account'}
            {mode === 'FORGOT' && 'Reset Password'}
            {(mode.startsWith('VERIFY') || mode === 'UPDATE_PASSWORD') && 'Secure Verification'}
          </h2>
        </div>

        {error && <div className="status-banner error"><AlertCircle size={14} /> {error}</div>}
        {msg && <div className="status-banner success"><AlertCircle size={14} /> {msg}</div>}

        {mode === 'LOGIN' && (
          <form onSubmit={handleLogin} className="auth-form">
            <div className="input-group">
              <Mail size={16} className="input-icon" />
              <input type="email" placeholder="Work Email" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="input-group">
              <KeyRound size={16} className="input-icon" />
              <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            
            <div className="form-meta">
              <button type="button" onClick={() => setMode('FORGOT')} className="text-link">Forgot Password?</button>
            </div>

            <button type="submit" disabled={loading} className="auth-btn">
              {loading ? 'Authenticating...' : <><LogIn size={16}/> Secure Login</>}
            </button>

            <div className="divider"><span>OR</span></div>

            {/* Requires NextAuth.js or custom OAuth setup on your backend */}
            <button type="button" onClick={() => alert('Implement NextAuth.js for custom DB OAuth')} className="google-btn">
              <svg width="16" height="16" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              Continue with Google
            </button>

            <div className="auth-switch">
              New here? <button type="button" onClick={() => setMode('SIGNUP')} className="text-link">Create an account</button>
            </div>
          </form>
        )}

        {mode === 'SIGNUP' && (
          <form onSubmit={handleSignup} className="auth-form">
            <div className="input-group">
              <Mail size={16} className="input-icon" />
              <input type="email" placeholder="Work Email" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="input-group">
              <KeyRound size={16} className="input-icon" />
              <input type="password" placeholder="Create Password" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>

            <button type="submit" disabled={loading} className="auth-btn">
              {loading ? 'Processing...' : <><UserPlus size={16}/> Create Account</>}
            </button>
            
            <div className="auth-switch">
              Already have an account? <button type="button" onClick={() => setMode('LOGIN')} className="text-link">Log in</button>
            </div>
          </form>
        )}

        {mode === 'FORGOT' && (
          <form onSubmit={handleForgot} className="auth-form">
            <p className="auth-desc">Enter your email and we'll send you an OTP to reset your password.</p>
            <div className="input-group">
              <Mail size={16} className="input-icon" />
              <input type="email" placeholder="Work Email" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <button type="submit" disabled={loading} className="auth-btn">
              {loading ? 'Sending OTP...' : 'Send Reset Code'} <ArrowRight size={14} />
            </button>
            <button type="button" onClick={() => setMode('LOGIN')} className="back-btn">Return to Login</button>
          </form>
        )}

        {(mode === 'VERIFY_SIGNUP' || mode === 'VERIFY_FORGOT') && (
          <form onSubmit={(e) => handleVerifyOtp(e, mode === 'VERIFY_SIGNUP' ? 'signup' : 'recovery')} className="auth-form">
            <p className="auth-desc">Enter the 6-digit code sent to <strong>{email}</strong>.</p>
            <div className="input-group">
              <KeyRound size={16} className="input-icon" />
              <input 
                type="text" placeholder="000000" value={otp} 
                onChange={e => setOtp(e.target.value)} required maxLength={6} className="otp-input"
              />
            </div>
            <button type="submit" disabled={loading} className="auth-btn">
              {loading ? 'Verifying...' : 'Verify Code'} <ArrowRight size={14} />
            </button>
            <button type="button" onClick={() => setMode(mode === 'VERIFY_SIGNUP' ? 'SIGNUP' : 'FORGOT')} className="back-btn">Go Back</button>
          </form>
        )}

        {mode === 'UPDATE_PASSWORD' && (
          <form onSubmit={handleUpdatePassword} className="auth-form">
            <div className="input-group">
              <Lock size={16} className="input-icon" />
              <input type="password" placeholder="Enter New Password" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <button type="submit" disabled={loading} className="auth-btn">
              {loading ? 'Updating...' : 'Save New Password'} <ArrowRight size={14} />
            </button>
          </form>
        )}
      </div>

      <style jsx>{`
        .auth-root { min-height:100vh; display:flex; align-items:center; justify-content:center; background:#f8fafc; padding:24px; background-image: radial-gradient(#e2e8f0 1px, transparent 1px); background-size: 24px 24px; }
        .auth-card { width:100%; max-width:400px; background:#fff; border:1px solid #e2e8f0; border-radius:8px; padding:32px; box-shadow:0 10px 25px -5px rgba(0,0,0,0.05); }
        .auth-header { display:flex; align-items:center; gap:10px; margin-bottom:24px; border-bottom:2px solid #0f172a; padding-bottom:12px; }
        .brand-dot { width:8px; height:8px; background:#36baad; border-radius:50%; }
        .auth-header h2 { font-size:18px; font-weight:800; margin:0; color:#0f172a; text-transform:uppercase; letter-spacing:0.05em; }
        .auth-desc { font-size:13px; color:#64748b; margin-bottom:20px; line-height:1.5; }
        .status-banner { display:flex; align-items:center; gap:8px; padding:10px 12px; font-size:12px; font-weight:600; border-radius:4px; margin-bottom:20px; line-height:1.4; }
        .status-banner.error { background:#fee2e2; color:#dc2626; border:1px solid #fecaca; }
        .status-banner.success { background:#dcfce7; color:#059669; border:1px solid #bbf7d0; }
        .input-group { position:relative; margin-bottom:16px; }
        .input-icon { position:absolute; left:12px; top:50%; transform:translateY(-50%); color:#94a3b8; }
        input { width:100%; box-sizing:border-box; padding:12px 12px 12px 40px; border:1px solid #e2e8f0; border-radius:4px; font-size:14px; outline:none; transition:border-color 0.2s; }
        input:focus { border-color:#000080; }
        .otp-input { letter-spacing:0.2em; font-weight:700; text-align:center; padding-left:12px; }
        .form-meta { display:flex; justify-content:flex-end; margin-bottom:16px; }
        .text-link { background:none; border:none; color:#36baad; font-size:12px; font-weight:700; cursor:pointer; padding:0; }
        .text-link:hover { color:#000080; text-decoration:underline; }
        .auth-btn { width:100%; display:flex; align-items:center; justify-content:center; gap:8px; background:#000080; color:#fff; border:none; padding:12px; font-size:14px; font-weight:700; border-radius:4px; cursor:pointer; transition:background 0.2s; }
        .auth-btn:hover:not(:disabled) { background:#36baad; }
        .auth-btn:disabled { opacity:0.7; cursor:not-allowed; }
        .divider { display:flex; align-items:center; text-align:center; margin:24px 0; }
        .divider::before, .divider::after { content:''; flex:1; border-bottom:1px solid #e2e8f0; }
        .divider span { padding:0 10px; color:#94a3b8; font-size:11px; font-weight:700; letter-spacing:0.05em; }
        .google-btn { width:100%; display:flex; align-items:center; justify-content:center; gap:10px; background:#fff; color:#334155; border:1px solid #cbd5e1; padding:12px; font-size:14px; font-weight:600; border-radius:4px; cursor:pointer; transition:background 0.2s; }
        .google-btn:hover { background:#f8fafc; border-color:#94a3b8; }
        .auth-switch { text-align:center; margin-top:24px; font-size:13px; color:#64748b; }
        .back-btn { width:100%; background:none; border:none; color:#64748b; font-size:12px; margin-top:16px; cursor:pointer; font-weight:600; }
        .back-btn:hover { color:#0f172a; text-decoration:underline; }
      `}</style>
    </div>
  )
}