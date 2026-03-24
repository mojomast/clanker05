'use client'

import { useState } from 'react'

interface SubscribeFormProps {
  serviceId?: string
  onSuccess?: () => void
}

export default function SubscribeForm({ serviceId, onSuccess }: SubscribeFormProps) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [subscribed, setSubscribed] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return

    setLoading(true)
    try {
      await fetch('/api/subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, serviceId }),
      })
      setSubscribed(true)
      onSuccess?.()
    } catch (error) {
      console.error('Failed to subscribe:', error)
    } finally {
      setLoading(false)
    }
  }

  if (subscribed) {
    return (
      <div className="bg-green-50 text-green-700 p-4 rounded-lg text-center">
        Thanks for subscribing! You&apos;ll receive updates at {email}
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
        className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {loading ? '...' : 'Subscribe'}
      </button>
    </form>
  )
}
