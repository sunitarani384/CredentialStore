import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method Not Allowed' })

  try {
    const { requestId, status, adminMessage } = req.body

    const { error } = await supabaseAdmin
      .from('support_requests')
      .update({ 
        status: status, 
        admin_message: adminMessage,
        updated_at: new Date().toISOString()
      })
      .eq('id', requestId)

    if (error) throw error
    return res.status(200).json({ message: 'Request updated successfully.' })

  } catch (error) {
    return res.status(500).json({ message: 'Failed to update request.' })
  }
}