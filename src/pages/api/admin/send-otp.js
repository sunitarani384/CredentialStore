import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

const resend = new Resend(process.env.RESEND_API_KEY)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method Not Allowed' })

  try {
    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    
    // Set 10-minute expiration
    const expiry = new Date(Date.now() + 10 * 60 * 1000).toISOString()

    // Save OTP & expiry to Supabase
    const { error: dbError } = await supabaseAdmin
      .from('admin_settings')
      .update({
        otp_code: otp,
        otp_expiry: expiry,
        updated_at: new Date().toISOString()
      })
      .eq('setting_key', 'admin_password')

    if (dbError) throw new Error(`Database error: ${dbError.message}`)

    // Send email via Resend
    const { error: emailError } = await resend.emails.send({
      from: 'Admin Portal <noreply@onenightfight.in>',
      to: [process.env.ADMIN_EMAIL],
      subject: 'Security Verification Code',
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #0f172a;">
          <h2>Admin Password Reset Request</h2>
          <p>Your one-time security verification code is:</p>
          <div style="font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #000080; background: #f1f5f9; padding: 12px 24px; display: inline-block; border-radius: 6px; margin: 16px 0;">
            ${otp}
          </div>
          <p style="color: #64748b; font-size: 13px;">This code will expire in 10 minutes. If you did not request this, please ignore this email.</p>
        </div>
      `
    })

    if (emailError) throw new Error(`Email delivery error: ${emailError.message}`)

    return res.status(200).json({ message: 'OTP sent successfully to your registered email.' })

  } catch (error) {
    console.error('Send OTP Error:', error)
    return res.status(500).json({ message: error.message || 'Failed to send OTP.' })
  }
}