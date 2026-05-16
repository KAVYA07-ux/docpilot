import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL as string,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string
)

async function checkMonths() {
  const { data, error } = await supabase
    .from('sales_data')
    .select('month')
    
  if (error) {
    console.error(error)
    return
  }
  
  const uniqueMonths = [...new Set(data.map(d => d.month))]
  console.log("Distinct months in DB:", uniqueMonths)
}

checkMonths()
