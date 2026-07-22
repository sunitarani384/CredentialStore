// src/pages/api/auth.js
import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { Resend } from 'resend'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)
const resend = new Resend(process.env.RESEND_API_KEY)
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key'

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method Not Allowed' })

  const { action, email, password, otp } = req.body

  try {
    if (action === 'SIGNUP') {
      // 1. Check if user exists
      const { data: existing } = await supabase.from('custom_users').select('id').eq('email', email).single()
      if (existing) return res.status(400).json({ message: 'Email already in use' })

      // 2. Hash password & Generate OTP
      const password_hash = await bcrypt.hash(password, 10)
      const newOtp = generateOTP()
      const otp_expires_at = new Date(Date.now() + 10 * 60000).toISOString() // 10 mins

      // 3. Save to DB
      const { error } = await supabase.from('custom_users').insert([{ email, password_hash, otp: newOtp, otp_expires_at }])
      if (error) throw error

      // 4. Send Email
      await resend.emails.send({
        from: 'Auth <noreply@onenightfight.in>',
        to: email,
        subject: 'Verify your account',
        html: `<p>Your verification code is: <strong>${newOtp}</strong></p>`
      })

      return res.status(200).json({ message: 'OTP sent' })
    }

    if (action === 'LOGIN') {
      const { data: user } = await supabase.from('custom_users').select('*').eq('email', email).single()
      if (!user) return res.status(400).json({ message: 'Invalid credentials' })
      if (!user.is_verified) return res.status(403).json({ message: 'Please verify your email first' })

      const isValid = await bcrypt.compare(password, user.password_hash)
      if (!isValid) return res.status(400).json({ message: 'Invalid credentials' })

      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
      
      // Set HttpOnly cookie for session
      res.setHeader('Set-Cookie', `token=${token}; HttpOnly; Path=/; Max-Age=604800; SameSite=Strict`)
      return res.status(200).json({ message: 'Login successful' })
    }

    if (action === 'VERIFY_OTP') {
      const { data: user } = await supabase.from('custom_users').select('*').eq('email', email).single()
      if (!user || user.otp !== otp || new Date() > new Date(user.otp_expires_at)) {
        return res.status(400).json({ message: 'Invalid or expired OTP' })
      }

      await supabase.from('custom_users').update({ is_verified: true, otp: null, otp_expires_at: null }).eq('email', email)
      
      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
      res.setHeader('Set-Cookie', `token=${token}; HttpOnly; Path=/; Max-Age=604800; SameSite=Strict`)
      return res.status(200).json({ message: 'Verified successfully' })
    }

    if (action === 'FORGOT') {
      const { data: user } = await supabase.from('custom_users').select('*').eq('email', email).single()
      if (!user) return res.status(400).json({ message: 'User not found' })

      const newOtp = generateOTP()
      const otp_expires_at = new Date(Date.now() + 10 * 60000).toISOString()

      await supabase.from('custom_users').update({ otp: newOtp, otp_expires_at }).eq('email', email)

      await resend.emails.send({
        from: 'Auth <noreply@onenightfight.in>',
        to: email,
        subject: 'Password Reset',
        html: `<p>Your reset code is: <strong>${newOtp}</strong></p>`
      })

      return res.status(200).json({ message: 'Reset OTP sent' })
    }

    if (action === 'RESET_PASSWORD') {
      const password_hash = await bcrypt.hash(password, 10)
      await supabase.from('custom_users').update({ password_hash }).eq('email', email)
      return res.status(200).json({ message: 'Password updated successfully' })
    }

  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: 'Internal Server Error' })
  }
}