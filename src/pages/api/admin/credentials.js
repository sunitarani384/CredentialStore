// src/pages/api/admin/credentials.js
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' })
  }

  const authHeader = req.headers.authorization
  if (authHeader !== `Bearer ${process.env.NEXT_PUBLIC_ADMIN_MASTERKEY}`) {
    return res.status(401).json({ message: 'Unauthorized: Invalid Masterkey' })
  }

  const { title, price, category_id, credentials } = req.body

  if (!title || !price || !category_id || !credentials || credentials.length === 0) {
    return res.status(400).json({ message: 'All fields and at least one credential are required' })
  }

  try {
    // 1. Filter out completely new items (they don't have an ID yet)
    const toInsert = credentials
      .filter(c => !c.id)
      .map(cred => ({
        title,
        username: cred.username,
        password: cred.password,
        price: parseFloat(price),
        category_id,
        status: 'available'
      }))

    // 2. Filter out existing items (they have an ID, we update them)
    const toUpdate = credentials
      .filter(c => c.id)
      .map(cred => ({
        id: cred.id, // ID is required for updating
        title,
        username: cred.username,
        password: cred.password,
        price: parseFloat(price),
        category_id,
        status: cred.status || 'available'
      }))

    // Execute queries safely avoiding "mixed keys" bulk errors
    if (toInsert.length > 0) {
      const { error: insertError } = await supabaseAdmin.from('credentials').insert(toInsert)
      if (insertError) throw insertError
    }

    if (toUpdate.length > 0) {
      const { error: updateError } = await supabaseAdmin.from('credentials').upsert(toUpdate, { onConflict: 'id' })
      if (updateError) throw updateError
    }

    res.status(200).json({ message: 'Credentials saved successfully' })
  } catch (error) {
    console.error('Upload error:', error)
    res.status(500).json({ message: error.message || 'Internal Server Error' })
  }
}