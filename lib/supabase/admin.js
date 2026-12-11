import 'server-only'
import { createClient } from '@supabase/supabase-js'

// Cliente con service_role: SOLO en el servidor. Nunca usar NEXT_PUBLIC_ para esta clave.
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    db: { schema: 'turnos' },
    auth: { autoRefreshToken: false, persistSession: false },
  })
}
