import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { SalesCharts } from '@/components/dashboard/SalesCharts'
import { ExportPptButton } from '@/components/dashboard/ExportPptButton'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/')
  }

  // Ensure user has a region (for prototype, auto-create one if none exists)
  let { data: regions } = await supabase
    .from('regions')
    .select('*')
    .eq('manager_id', user.id)
    .order('created_at', { ascending: false })

  let regionId = null;

  if (!regions || regions.length === 0) {
    // Create a default region for this new user
    const { data: newRegion } = await supabase
      .from('regions')
      .insert([
        { name: `My Workspace`, manager_id: user.id }
      ])
      .select()
      .single()
    
    if (newRegion) {
      regionId = newRegion.id;
    }
  } else {
    regionId = regions[0].id;
  }

  // Fetch Sales Data
  const { data: salesData } = await supabase
    .from('sales_data')
    .select('*')
    .eq('region_id', regionId)
    .order('month', { ascending: false })
    .limit(10000)

  const totalRevenue = salesData?.reduce((sum, item) => sum + Number(item.revenue), 0) || 0
  const formattedRevenue = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalRevenue)

  let topProduct = 'Unknown'
  const productSales = salesData?.reduce((acc, curr) => {
    // Only aggregate if it's not "Unknown"
    if (curr.product_name !== 'Unknown') {
      acc[curr.product_name] = (acc[curr.product_name] || 0) + Number(curr.revenue)
    }
    return acc
  }, {} as Record<string, number>)

  if (productSales && Object.keys(productSales).length > 0) {
    const sorted = Object.entries(productSales).sort((a, b) => (b[1] as number) - (a[1] as number))
    if (sorted.length > 0) topProduct = sorted[0][0]
  }

  // Calculate total unique Reps/Territories
  const uniqueReps = new Set(salesData?.map(d => d.zone_name || d.sales_rep_name)).size

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-outfit font-bold text-white">Welcome back.</h1>
          <p className="text-gray-400 mt-1">Upload your latest regional sales data to generate insights.</p>
        </div>
        <ExportPptButton data={salesData || []} />
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
        {/* Quick Stats */}
        <div className="glass-panel p-6 flex flex-col justify-center">
          <h3 className="text-sm font-medium text-gray-400 mb-2">Total Revenue (All Time)</h3>
          <p className="text-4xl font-outfit font-bold text-emerald-400">{formattedRevenue}</p>
        </div>
        {topProduct !== 'Unknown' ? (
          <div className="glass-panel p-6 flex flex-col justify-center">
            <h3 className="text-sm font-medium text-gray-400 mb-2">Top Performing Product</h3>
            <p className="text-2xl font-outfit font-semibold text-primary-light truncate">{topProduct}</p>
          </div>
        ) : (
          <div className="glass-panel p-6 flex flex-col justify-center">
            <h3 className="text-sm font-medium text-gray-400 mb-2">Active Territories</h3>
            <p className="text-3xl font-outfit font-semibold text-primary-light">{uniqueReps}</p>
          </div>
        )}
        <div className="glass-panel p-6 flex flex-col justify-center">
          <h3 className="text-sm font-medium text-gray-400 mb-2">Total Records Processed</h3>
          <p className="text-2xl font-outfit font-semibold text-white">{salesData?.length || 0}</p>
        </div>
        <div className="glass-panel p-6 flex flex-col justify-center bg-primary/10 border-primary/20">
          <h3 className="text-sm font-medium text-primary-light mb-2">AI Insights Ready</h3>
          <p className="text-sm text-gray-300">Your data is synced with Groq. Ask questions in the AI Assistant tab.</p>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="mt-8">
        <h2 className="text-2xl font-outfit font-bold text-white mb-6">Performance Analytics</h2>
        <SalesCharts data={salesData || []} />
      </div>

    </div>
  )
}
