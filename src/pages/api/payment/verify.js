// src/pages/api/payment/verify.js
import crypto from 'crypto'
import { createClient } from '@supabase/supabase-js'

// Use the Service Role Key for backend updates to bypass RLS policies if necessary
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' })
  }

  const { 
    razorpay_order_id, 
    razorpay_payment_id, 
    razorpay_signature, 
    credentialId, 
    userId 
  } = req.body

  try {
    // 1. Verify the Razorpay signature
    const text = `${razorpay_order_id}|${razorpay_payment_id}`
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(text)
      .digest('hex')

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: 'Invalid payment signature' })
    }

    // 2. Mark the credential as sold AND assign it to the user.
    // The .eq('status', 'available') ensures that if two people hit this 
    // endpoint at the exact same millisecond, only the first one succeeds.
    const { data, error } = await supabaseAdmin
      .from('credentials')
      .update({ 
        status: 'sold', 
        buyer_id: userId 
      })
      .eq('id', credentialId)
      .eq('status', 'available')
      .select()

    // If data is empty, it means the item was not 'available' to update
    if (error || !data || data.length === 0) {
      return res.status(409).json({ 
        message: 'Transaction verified, but item was already sold. Please contact support for a refund.' 
      })
    }

    res.status(200).json({ message: 'Payment verified and item secured successfully' })
  } catch (error) {
    console.error('Verification error:', error)
    res.status(500).json({ message: 'Internal Server Error' })
  }
}