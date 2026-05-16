import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AiChat } from '@/components/dashboard/AiChat'

export default async function AiAssistantPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/')

  // Get region
  const { data: regions } = await supabase.from('regions').select('*').eq('manager_id', user.id).order('created_at', { ascending: false })
  const regionId = regions?.[0]?.id

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)]">
      <header className="mb-6 shrink-0">
        <h1 className="text-3xl font-outfit font-bold text-white">AI Assistant</h1>
        <p className="text-gray-400 mt-1">Talk to your sales data using natural language.</p>
      </header>

      <div className="flex-1 w-full max-w-4xl mx-auto">
        <AiChat regionId={regionId} />
      </div>
    </div>
  )
}
