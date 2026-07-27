import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method Not Allowed' })

  const { otp, newPassword } = req.body

  if (!otp || !newPassword) {
    return res.status(400).json({ message: 'OTP and new password are required.' })
  }

  try {
    // 1. Fetch current stored OTP and expiry
    const { data: record, error: fetchError } = await supabaseAdmin
      .from('admin_settings')
      .select('otp_code, otp_expiry')
      .eq('setting_key', 'admin_password')
      .single()

    if (fetchError || !record) {
      return res.status(404).json({ message: 'Admin settings record not found.' })
    }

    // 2. Validate OTP code
    if (!record.otp_code || record.otp_code !== otp.trim()) {
      return res.status(400).json({ message: 'Invalid verification code.' })
    }

    // 3. Check expiration
    const now = new Date()
    const expiry = new Date(record.otp_expiry)
    if (now > expiry) {
      return res.status(400).json({ message: 'Verification code has expired. Request a new one.' })
    }

    // 4. Update secondary password & clear used OTP
    const { error: updateError } = await supabaseAdmin
      .from('admin_settings')
      .update({
        setting_value: newPassword,
        otp_code: null,
        otp_expiry: null,
        updated_at: new Date().toISOString()
      })
      .eq('setting_key', 'admin_password')

    if (updateError) throw new Error(updateError.message)

    return res.status(200).json({ message: 'Database admin password updated successfully!' })

  } catch (error) {
    console.error('Reset Password Error:', error)
    return res.status(500).json({ message: error.message || 'Failed to update password.' })
  }
}