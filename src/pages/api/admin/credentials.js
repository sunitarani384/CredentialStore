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

  const { title, username, password, price, category_id } = req.body

  if (!title || !username || !password || !price || !category_id) {
    return res.status(400).json({ message: 'All fields, including category, are required' })
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('credentials')
      .insert([
        { 
          title, 
          username, 
          password, 
          price: parseFloat(price),
          category_id,
          status: 'available'
        }
      ])
      .select()

    if (error) throw error

    res.status(200).json({ message: 'Credential published successfully', data })
  } catch (error) {
    console.error('Upload error:', error)
    res.status(500).json({ message: 'Internal Server Error' })
  }
}