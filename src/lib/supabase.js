// src/lib/supabase.js
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Strict check to ensure the variables are present and not empty strings
if (!supabaseUrl || supabaseUrl === 'undefined') {
  throw new Error('NEXT_PUBLIC_SUPABASE_URL is missing or invalid in .env.local')
}

if (!supabaseAnonKey || supabaseAnonKey === 'undefined') {
  throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY is missing or invalid in .env.local')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)