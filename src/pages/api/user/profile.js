// src/pages/api/user/profile.js
import { createClient } from '@supabase/supabase-js'
import jwt from 'jsonwebtoken'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' })
  }

  try {
    const token = req.cookies.token
    if (!token) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const decoded = jwt.verify(token, JWT_SECRET)
    const userId = decoded.id

    // THE FIX: We added full_name and billing_details to this select query
    const { data: user, error: userError } = await supabaseAdmin
      .from('custom_users')
      .select('id, email, wallet_balance, full_name, billing_details')
      .eq('id', userId)
      .single()

    if (userError || !user) {
      return res.status(404).json({ message: 'User not found' })
    }

    // Fetch the user's purchased items
    const { data: purchases, error: purchaseError } = await supabaseAdmin
      .from('credentials')
      .select('*')
      .eq('buyer_id', userId)
      .eq('status', 'sold')
      .order('created_at', { ascending: false })

    if (purchaseError) {
      console.error('Error fetching purchases:', purchaseError)
    }

    // Send everything back to the dashboard
    res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        billing_details: user.billing_details
      },
      walletBalance: user.wallet_balance || 0,
      purchases: purchases || []
    })

  } catch (error) {
    console.error('Profile fetch error:', error)
    res.status(401).json({ message: 'Invalid or expired token' })
  }
}