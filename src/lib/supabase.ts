import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabase: SupabaseClient | null =
  supabaseUrl && publishableKey ? createClient(supabaseUrl, publishableKey) : null

export const isSupabaseConfigured = supabase !== null
