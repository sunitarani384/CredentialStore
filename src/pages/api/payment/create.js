// src/pages/api/payment/create.js
import { razorpay } from '../../../lib/razorpay'
import { supabase } from '../../../lib/supabase'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' })
  }

  const { credentialId } = req.body

  try {
    // 1. Verify the item is still available
    const { data: item, error } = await supabase
      .from('credentials')
      .select('price, status')
      .eq('id', credentialId)
      .single()

    if (error || !item) {
      return res.status(404).json({ message: 'Credential not found' })
    }

    if (item.status !== 'available') {
      return res.status(400).json({ message: 'This item has already been sold.' })
    }

    // 2. Create Razorpay order (amount is in paise/smallest currency unit)
    const options = {
      amount: Math.round(item.price * 100), 
      currency: 'INR',
      receipt: `rcpt_${credentialId.substring(0, 8)}`,
    }

    const order = await razorpay.orders.create(options)

    // 3. Return the order details to the frontend
    res.status(200).json({
      id: order.id,
      amount: order.amount,
      currency: order.currency
    })
  } catch (error) {
    console.error('Order creation error:', error)
    res.status(500).json({ message: 'Internal Server Error' })
  }
}