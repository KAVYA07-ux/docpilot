'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function clearRegionalData(regionId: string) {
  try {
    const supabase = await createClient()
    
    // Delete all records for this region
    const { error } = await supabase
      .from('sales_data')
      .delete()
      .eq('region_id', regionId)
      
    if (error) {
      console.error("Delete error:", error)
      throw new Error("Failed to clear data.")
    }
    
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/reports')
    return { success: true }
  } catch (err: any) {
    return { error: err.message }
  }
}
