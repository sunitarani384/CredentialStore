// src/pages/api/payment/verify.js
import crypto from 'crypto'
import { createClient } from '@supabase/supabase-js'
import jwt from 'jsonwebtoken'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' })
  }

  try {
    // 1. SECURITY FIX: Extract userId securely from the JWT cookie
    const token = req.cookies.token
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized transaction.' })
    }
    
    const decoded = jwt.verify(token, JWT_SECRET)
    const userId = decoded.id

    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature, 
      credentialId 
    } = req.body

    // 2. Verify the Razorpay signature
    const text = `${razorpay_order_id}|${razorpay_payment_id}`
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(text)
      .digest('hex')

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: 'Invalid payment signature' })
    }

    // 3. Mark the credential as sold AND assign it to the user.
    const { data, error } = await supabaseAdmin
      .from('credentials')
      .update({ 
        status: 'sold', 
        buyer_id: userId 
      })
      .eq('id', credentialId)
      .eq('status', 'available')
      .select()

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