import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { FileUpload } from '@/components/dashboard/FileUpload'
import { ClearDataButton } from '@/components/dashboard/ClearDataButton'

export default async function ReportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/')

  // Get region
  const { data: regions } = await supabase
    .from('regions')
    .select('*')
    .eq('manager_id', user.id)
    .order('created_at', { ascending: false })
  let regionId = regions?.[0]?.id

  if (!regionId) {
    // Attempt to auto-create if missing
    const { data: newRegion } = await supabase
      .from('regions')
      .insert([{ name: `My Workspace`, manager_id: user.id }])
      .select()
      .single()
    if (newRegion) regionId = newRegion.id
  }

  // Fetch recent uploads preview
  const { data: recentData } = await supabase
    .from('sales_data')
    .select('*')
    .eq('region_id', regionId)
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <div className="space-y-8 flex flex-col h-full">
      <header className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-outfit font-bold text-white">Data Ingestion</h1>
          <p className="text-gray-400 mt-1">Upload and manage your regional sales spreadsheets.</p>
        </div>
        {regionId && <ClearDataButton regionId={regionId} />}
      </header>

      <div className="glass-panel p-8 flex-1 flex flex-col">
        <FileUpload regionId={regionId} userId={user.id} />
      </div>

      {recentData && recentData.length > 0 && (
        <div className="glass-panel p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Recent Records</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/5 text-gray-400">
                <tr>
                  <th className="p-3 font-medium rounded-tl-lg">Rep Name</th>
                  <th className="p-3 font-medium">Product</th>
                  <th className="p-3 font-medium">Units</th>
                  <th className="p-3 font-medium">Revenue</th>
                  <th className="p-3 font-medium rounded-tr-lg">Month</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentData.map((row: any) => (
                  <tr key={row.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-3 text-white">{row.sales_rep_name}</td>
                    <td className="p-3 text-gray-300">{row.product_name}</td>
                    <td className="p-3 text-gray-300">{row.units_sold}</td>
                    <td className="p-3 text-emerald-400">${Number(row.revenue).toLocaleString()}</td>
                    <td className="p-3 text-gray-400">{row.month}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
