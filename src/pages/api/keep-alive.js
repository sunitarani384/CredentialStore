// src/pages/api/keep-alive.js
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

export default async function handler(req, res) {
  try {
    // 1. Wake up the DB by inserting a log
    const { error } = await supabaseAdmin
      .from('system_logs')
      .insert({
        event_type: 'keep_alive_ping',
        message: 'System ping executed successfully.'
      })

    if (error) throw error

    // 2. Auto-cleanup: Delete logs older than 30 days to save free-tier space
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    await supabaseAdmin
      .from('system_logs')
      .delete()
      .lt('created_at', thirtyDaysAgo)

    return res.status(200).json({ status: 'success', message: 'Database pinged & logged.' })
  } catch (err) {
    console.error('Ping failed:', err)
    return res.status(500).json({ status: 'error', message: err.message })
  }
}