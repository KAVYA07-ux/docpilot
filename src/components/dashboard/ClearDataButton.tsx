'use client'

import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { clearRegionalData } from '@/app/actions/data'
import { useRouter } from 'next/navigation'

export function ClearDataButton({ regionId }: { regionId: string }) {
  const [isClearing, setIsClearing] = useState(false)
  const router = useRouter()

  const handleClear = async () => {
    if (!confirm("Are you sure you want to delete ALL sales records for your region? This cannot be undone.")) return;
    
    setIsClearing(true)
    const res = await clearRegionalData(regionId)
    if (res.error) {
      alert(res.error)
    } else {
      router.refresh()
    }
    setIsClearing(false)
  }

  return (
    <button 
      onClick={handleClear}
      disabled={isClearing}
      className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors text-sm font-medium border border-red-500/20 disabled:opacity-50"
    >
      <Trash2 size={16} />
      {isClearing ? 'Clearing...' : 'Clear All Data'}
    </button>
  )
}
