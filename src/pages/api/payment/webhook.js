// src/pages/api/payment/webhook.js
import crypto from 'crypto'
import { createClient } from '@supabase/supabase-js'

// Disable Next.js default body parser to get the raw stream for signature verification
export const config = {
  api: { bodyParser: false }
}

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

// Helper function to read the raw body stream
async function getRawBody(req) {
  const chunks = []
  for await (const chunk of req) {
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' })
  }

  try {
    const rawBody = await getRawBody(req)
    const signature = req.headers['x-razorpay-signature']
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET // Set this in .env.local

    // 1. Verify the webhook signature
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex')

    if (expectedSignature !== signature) {
      return res.status(400).json({ message: 'Invalid webhook signature' })
    }

    // 2. Parse the verified payload
    const payload = JSON.parse(rawBody)

    // 3. Handle the successful payment event
    if (payload.event === 'payment.captured') {
      const paymentEntity = payload.payload.payment.entity
      
      // Extract the notes we sent from the frontend
      const credentialId = paymentEntity.notes?.credentialId
      const userId = paymentEntity.notes?.userId

      if (credentialId && userId) {
        // Fallback update: Mark item as sold if the frontend verify.js failed to do so
        await supabaseAdmin
          .from('credentials')
          .update({ 
            status: 'sold', 
            buyer_id: userId 
          })
          .eq('id', credentialId)
          .eq('status', 'available') // Only update if it hasn't been updated already
      }
    }

    // Always return 200 OK so Razorpay knows you received it and doesn't keep retrying
    res.status(200).json({ status: 'ok' })

  } catch (error) {
    console.error('Webhook Error:', error)
    res.status(500).json({ message: 'Webhook handler failed' })
  }
}