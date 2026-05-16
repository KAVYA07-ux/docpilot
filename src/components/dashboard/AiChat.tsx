'use client'

import { useState } from 'react'
import { Send, Bot, User } from 'lucide-react'
import { askAiAboutSales } from '@/app/actions/ai'

export function AiChat({ regionId }: { regionId: string }) {
  const [query, setQuery] = useState('')
  const [messages, setMessages] = useState<{role: 'user' | 'ai', content: string}[]>([
    { role: 'ai', content: "Hi! I'm your DocPilot AI Assistant. Ask me anything about your region's sales data!" }
  ])
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    const userMessage = query.trim()
    setQuery('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setIsLoading(true)

    try {
      const response = await askAiAboutSales(userMessage, regionId)
      setMessages(prev => [...prev, { role: 'ai', content: response }])
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', content: 'An error occurred.' }])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="glass-panel h-full flex flex-col overflow-hidden border border-white/10 rounded-xl">
      <div className="p-4 border-b border-white/10 bg-white/5 flex items-center gap-2">
        <Bot className="text-primary-light" />
        <h3 className="font-semibold text-white">AI Assistant</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[400px]">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'ai' && (
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <Bot size={16} className="text-primary-light" />
              </div>
            )}
            <div className={`p-3 rounded-2xl max-w-[80%] text-sm ${
              msg.role === 'user' 
                ? 'bg-primary text-white rounded-tr-sm' 
                : 'bg-white/10 text-gray-200 rounded-tl-sm'
            }`}>
              {msg.content}
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <User size={16} className="text-gray-400" />
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <Bot size={16} className="text-primary-light animate-pulse" />
            </div>
            <div className="p-3 rounded-2xl bg-white/10 text-gray-200 rounded-tl-sm text-sm flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-75"></span>
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-150"></span>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-white/10 bg-black/20 flex gap-2">
        <input 
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="e.g., Which zone grew the most?"
          className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-sm text-white focus:outline-none focus:border-primary/50"
          disabled={isLoading}
        />
        <button 
          type="submit"
          disabled={isLoading || !query.trim()}
          className="p-2 rounded-full bg-primary text-white hover:bg-primary-light disabled:opacity-50 transition-colors"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  )
}
