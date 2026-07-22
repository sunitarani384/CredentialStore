// src/pages/api/support/raise-request.js
import { createClient } from '@supabase/supabase-js'
import jwt from 'jsonwebtoken'

const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method Not Allowed' })

  try {
    const token = req.cookies.token
    if (!token) return res.status(401).json({ message: 'Unauthorized' })
    
    const decoded = jwt.verify(token, JWT_SECRET)
    const userId = decoded.id
    
    // NEW: Extract userMessage from the request body
    const { credentialId, userMessage } = req.body

    const { data: existing } = await supabaseAdmin
      .from('support_requests')
      .select('id')
      .eq('credential_id', credentialId)
      .eq('status', 'pending')
      .single()

    if (existing) return res.status(400).json({ message: 'A pending request already exists for this asset.' })

    // NEW: Insert user_message into the database
    const { error } = await supabaseAdmin
      .from('support_requests')
      .insert({ 
        user_id: userId, 
        credential_id: credentialId, 
        status: 'pending',
        user_message: userMessage || null
      })

    if (error) throw error
    return res.status(200).json({ message: 'Support request raised successfully.' })

  } catch (error) {
    return res.status(500).json({ message: 'Failed to raise request.' })
  }
}