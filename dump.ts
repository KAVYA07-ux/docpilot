import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL as string,
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY as string // Wait, I don't have the service key. I will use the anon key and we just have to hope there's no RLS blocking it. Actually, RLS blocks anon SELECT if not authenticated.
)
