// src/pages/api/wallet/recharge.js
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
    if (!token) return res.status(401).json({ message: 'Unauthorized. Please log in.' })
    
    const decoded = jwt.verify(token, JWT_SECRET)
    const userId = decoded.id

    const { amount, razorpay_payment_id } = req.body

    if (!amount || !razorpay_payment_id) {
      return res.status(400).json({ message: 'Missing payment details.' })
    }

    const { data: user, error: fetchError } = await supabaseAdmin
      .from('custom_users')
      .select('wallet_balance')
      .eq('id', userId)
      .single()

    if (fetchError || !user) throw new Error('User not found in database.')

    const currentBalance = parseFloat(user.wallet_balance) || 0
    const addedAmount = parseFloat(amount)
    const newBalance = currentBalance + addedAmount

    const { error: updateError } = await supabaseAdmin
      .from('custom_users')
      .update({ wallet_balance: newBalance })
      .eq('id', userId)

    if (updateError) throw updateError

    // NEW: Log the recharge in the transactions ledger
    await supabaseAdmin.from('transactions').insert({
      user_id: userId,
      type: 'recharge',
      amount: addedAmount,
      payment_method: 'razorpay',
      payment_id: razorpay_payment_id,
      description: 'Corporate Wallet Recharge'
    })

    return res.status(200).json({ message: 'Wallet recharged successfully.', newBalance })

  } catch (error) {
    console.error('Recharge Error:', error)
    return res.status(500).json({ message: 'Internal server error updating wallet.' })
  }
}