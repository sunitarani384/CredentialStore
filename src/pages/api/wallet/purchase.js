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

    // CHANGED: We now extract the 'itemIds' array
    const { itemIds, paymentMethod, razorpay_payment_id } = req.body

    if (!itemIds || !Array.isArray(itemIds) || itemIds.length === 0) {
      return res.status(400).json({ message: 'No items selected for purchase.' })
    }

    // Fetch ALL requested items from the DB
    const { data: items, error: itemError } = await supabaseAdmin
      .from('credentials')
      .select('*')
      .in('id', itemIds) // Matches any ID in the array

    if (itemError) return res.status(404).json({ message: `DB Error finding items: ${itemError.message}` })
    
    if (items.length !== itemIds.length) {
      return res.status(400).json({ message: 'One or more items could not be found.' })
    }

    // Ensure NONE of the selected items were sold while the user was at checkout
    const unavailableItems = items.filter(i => i.status !== 'available')
    if (unavailableItems.length > 0) {
      return res.status(400).json({ message: 'One or more selected items have already been sold.' })
    }

    // Calculate the total price securely on the backend
    const totalPrice = items.reduce((sum, item) => sum + parseFloat(item.price), 0)
    const itemTitle = items[0].title // We use the first item's title for the transaction log
    const qty = items.length

    // --- WALLET FLOW ---
    if (paymentMethod === 'wallet') {
      const { data: user, error: userError } = await supabaseAdmin
        .from('custom_users')
        .select('wallet_balance')
        .eq('id', userId)
        .single()

      if (userError) return res.status(400).json({ message: `DB Error finding user: ${userError.message}` })
      
      const currentBalance = parseFloat(user.wallet_balance) || 0

      if (currentBalance < totalPrice) return res.status(400).json({ message: 'Insufficient wallet balance.' })

      const { error: updateWalletError } = await supabaseAdmin
        .from('custom_users')
        .update({ wallet_balance: currentBalance - totalPrice })
        .eq('id', userId)

      if (updateWalletError) return res.status(500).json({ message: `Wallet deduct failed: ${updateWalletError.message}` })

      // UPDATE ALL ITEMS: Mark the entire array of IDs as sold
      const { error: updateItemError } = await supabaseAdmin
        .from('credentials')
        .update({ status: 'sold', buyer_id: userId })
        .in('id', itemIds)

      if (updateItemError) return res.status(500).json({ message: `Item transfer failed: ${updateItemError.message}` })

      // Log distinct wallet transactions for each purchased credential
      const transactionLogs = itemIds.map(id => ({
        user_id: userId,
        type: 'purchase',
        amount: items[0].price, 
        payment_method: 'wallet',
        description: `Acquired Asset: ${itemTitle} (UID: ${id.split('-')[0].toUpperCase()})`
      }))
      await supabaseAdmin.from('transactions').insert(transactionLogs)

      return res.status(200).json({ message: 'Purchase successful via Wallet.' })
    }

    // --- RAZORPAY FLOW ---
    if (paymentMethod === 'razorpay') {
      if (!razorpay_payment_id) return res.status(400).json({ message: 'Payment ID missing from frontend.' })

      try {
        await razorpay.payments.capture(razorpay_payment_id, Math.round(totalPrice * 100), 'INR')
      } catch (captureErr) {
        console.error('Razorpay Capture Error:', captureErr)
        return res.status(400).json({ message: `Capture failed: ${captureErr.error?.description || 'Check API keys'}` })
      }

      // UPDATE ALL ITEMS: Mark the entire array of IDs as sold
      const { error: updateItemError } = await supabaseAdmin
        .from('credentials')
        .update({ status: 'sold', buyer_id: userId })
        .in('id', itemIds)

      if (updateItemError) return res.status(500).json({ message: `DB Transfer Error: ${updateItemError.message}` })

      // Log distinct razorpay transactions for each purchased credential
      const transactionLogs = itemIds.map(id => ({
        user_id: userId,
        type: 'purchase',
        amount: items[0].price, 
        payment_method: 'razorpay',
        payment_id: razorpay_payment_id,
        description: `Acquired Asset: ${itemTitle} (UID: ${id.split('-')[0].toUpperCase()})`
      }))
      await supabaseAdmin.from('transactions').insert(transactionLogs)

      return res.status(200).json({ message: 'Purchase successful via Razorpay.' })
    }

    return res.status(400).json({ message: 'Invalid payment method.' })

  } catch (error) {
    console.error('Fatal Purchase Error:', error)
    return res.status(500).json({ message: `System error: ${error.message}` })
  }
}