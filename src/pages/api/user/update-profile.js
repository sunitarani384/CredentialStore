// src/pages/api/user/update-profile.js
import { createClient } from '@supabase/supabase-js'
import jwt from 'jsonwebtoken'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method Not Allowed' })

  try {
    const token = req.cookies.token
    if (!token) return res.status(401).json({ message: 'Unauthorized' })
    
    const decoded = jwt.verify(token, JWT_SECRET)
    const userId = decoded.id

    const { fullName, billingDetails } = req.body

    const { error } = await supabaseAdmin
      .from('custom_users')
      .update({ 
        full_name: fullName,
        billing_details: billingDetails // Supabase handles JSONB objects automatically
      })
      .eq('id', userId)

    if (error) throw error

    return res.status(200).json({ message: 'Profile updated successfully' })

  } catch (error) {
    console.error('Update Profile Error:', error.message)
    return res.status(500).json({ message: 'Failed to update profile' })
  }
}