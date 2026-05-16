import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, FileSpreadsheet, LogOut, Settings, Bot } from 'lucide-react'
import fs from 'fs'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/')
  }

  try {
    const { data: regions } = await supabase.from('regions').select('*').eq('manager_id', user.id).order('created_at', { ascending: false })
    if (regions && regions.length > 0) {
      const { data: salesData } = await supabase.from('sales_data').select('month, zone_name, revenue').eq('region_id', regions[0].id)
      fs.writeFileSync('C:\\Users\\KAVYA MEHNDIRATTA\\.gemini\\antigravity\\scratch\\docpilot\\dump.json', JSON.stringify({
        total: salesData?.length,
        months: Array.from(new Set(salesData?.map(d => d.month))),
        zones: Array.from(new Set(salesData?.map(d => d.zone_name))),
        sample: salesData?.slice(0, 5)
      }, null, 2))
    }
  } catch (e) {}

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden text-foreground">
      {/* Sidebar */}
      <aside className="w-64 glass-panel m-4 flex flex-col gap-6 !rounded-2xl relative z-10 p-6 hidden md:flex">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-secondary flex items-center justify-center font-bold text-white shadow-lg">
            DP
          </div>
          <span className="font-outfit font-semibold text-xl tracking-wide text-white">DocPilot</span>
        </div>

        <nav className="flex flex-col gap-2 flex-1">
          <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/10 text-gray-200 transition-colors">
            <LayoutDashboard size={20} />
            Dashboard
          </Link>
          <Link href="/dashboard/reports" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/10 text-gray-200 transition-colors">
            <FileSpreadsheet size={20} />
            Reports / Upload
          </Link>
          <Link href="/dashboard/ai" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/10 text-gray-200 transition-colors">
            <Bot size={20} />
            AI Assistant
          </Link>
          <Link href="/dashboard/settings" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/10 text-gray-200 transition-colors">
            <Settings size={20} />
            Settings
          </Link>
        </nav>

        <div className="mt-auto border-t border-white/10 pt-4 flex flex-col gap-4">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold border border-white/20">
              {user.email?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium text-white truncate">{user.user_metadata?.full_name || 'Manager'}</span>
              <span className="text-xs text-gray-500 truncate">{user.email}</span>
            </div>
          </div>
          <form action="/auth/signout" method="POST">
            <button className="flex items-center gap-3 px-4 py-2 w-full text-left rounded-xl text-red-400 font-medium hover:bg-red-400/10 transition-colors">
              <LogOut size={20} />
              Sign Out
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-full overflow-y-auto p-4 md:p-8 relative">
        <div className="w-full h-full flex flex-col gap-8">
          {children}
        </div>
      </main>
    </div>
  )
}
