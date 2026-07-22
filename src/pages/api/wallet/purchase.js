// src/pages/api/wallet/purchase.js
import { createClient } from '@supabase/supabase-js'
import jwt from 'jsonwebtoken'
import Razorpay from 'razorpay'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key'

const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
})

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method Not Allowed' })

  try {
    const token = req.cookies.token
    if (!token) return res.status(401).json({ message: 'Unauthorized. Please log in.' })
    
    const decoded = jwt.verify(token, JWT_SECRET)
    const userId = decoded.id

    const { itemId, paymentMethod, razorpay_payment_id } = req.body

    const { data: item, error: itemError } = await supabaseAdmin
      .from('credentials')
      .select('*')
      .eq('id', itemId)
      .single()

    if (itemError) return res.status(404).json({ message: `DB Error finding item: ${itemError.message}` })
    if (item.status !== 'available') return res.status(400).json({ message: 'Item is already sold.' })

    // --- WALLET FLOW ---
    if (paymentMethod === 'wallet') {
      const { data: user, error: userError } = await supabaseAdmin
        .from('custom_users')
        .select('wallet_balance')
        .eq('id', userId)
        .single()

      if (userError) return res.status(400).json({ message: `DB Error finding user: ${userError.message}` })
      
      const currentBalance = parseFloat(user.wallet_balance) || 0
      const price = parseFloat(item.price)

      if (currentBalance < price) return res.status(400).json({ message: 'Insufficient wallet balance.' })

      const { error: updateWalletError } = await supabaseAdmin
        .from('custom_users')
        .update({ wallet_balance: currentBalance - price })
        .eq('id', userId)

      if (updateWalletError) return res.status(500).json({ message: `Wallet deduct failed: ${updateWalletError.message}` })

      const { error: updateItemError } = await supabaseAdmin
        .from('credentials')
        .update({ status: 'sold', buyer_id: userId })
        .eq('id', itemId)

      if (updateItemError) return res.status(500).json({ message: `Item transfer failed: ${updateItemError.message}` })

      // NEW: Log the wallet purchase
      await supabaseAdmin.from('transactions').insert({
        user_id: userId,
        type: 'purchase',
        amount: price,
        payment_method: 'wallet',
        description: `Acquired Asset: ${item.title}`
      })

      return res.status(200).json({ message: 'Purchase successful via Wallet.' })
    }

    // --- RAZORPAY FLOW ---
    if (paymentMethod === 'razorpay') {
      if (!razorpay_payment_id) return res.status(400).json({ message: 'Payment ID missing from frontend.' })

      try {
        await razorpay.payments.capture(razorpay_payment_id, Math.round(item.price * 100), 'INR')
      } catch (captureErr) {
        console.error('Razorpay Capture Error:', captureErr)
        return res.status(400).json({ message: `Capture failed: ${captureErr.error?.description || 'Check API keys'}` })
      }

      const { error: updateItemError } = await supabaseAdmin
        .from('credentials')
        .update({ status: 'sold', buyer_id: userId })
        .eq('id', itemId)

      if (updateItemError) return res.status(500).json({ message: `DB Transfer Error: ${updateItemError.message}` })

      // NEW: Log the razorpay purchase
      await supabaseAdmin.from('transactions').insert({
        user_id: userId,
        type: 'purchase',
        amount: item.price,
        payment_method: 'razorpay',
        payment_id: razorpay_payment_id,
        description: `Acquired Asset: ${item.title}`
      })

      return res.status(200).json({ message: 'Purchase successful via Razorpay.' })
    }

    return res.status(400).json({ message: 'Invalid payment method.' })

  } catch (error) {
    console.error('Fatal Purchase Error:', error)
    return res.status(500).json({ message: `System error: ${error.message}` })
  }
}