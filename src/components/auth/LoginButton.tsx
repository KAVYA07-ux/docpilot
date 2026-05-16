'use client'

import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'

export function LoginButton({ className, children }: { className?: string, children?: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async () => {
    setIsLoading(true)
    try {
      const supabase = createClient()
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      
      if (error) {
        alert(error.message)
      }
    } catch (err: any) {
      alert("Error initializing login: " + err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button 
      onClick={handleLogin} 
      disabled={isLoading}
      className={className}
    >
      {isLoading ? 'Connecting...' : (children || 'Sign In with Google')}
    </button>
  )
}
