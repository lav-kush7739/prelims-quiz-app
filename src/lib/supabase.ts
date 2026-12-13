import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isLocalAuthBypass =
  import.meta.env.DEV && import.meta.env.VITE_LOCAL_AUTH_BYPASS === 'true'

export const isSupabaseConfigured =
  Boolean(url && key) &&
  url !== 'https://your-project.supabase.co' &&
  key !== 'placeholder'

export const supabase: SupabaseClient | null = !isLocalAuthBypass && isSupabaseConfigured
  ? createClient(url!, key!)
  : null
