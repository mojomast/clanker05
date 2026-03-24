'use client'

import { useState } from 'react'
import DiffInput from '@/components/DiffInput'
import ReviewOutput from '@/components/ReviewOutput'
import { ReviewResult, PatternMatch } from '@/lib/review'

export default function Home() {
  const [review, setReview] = useState<ReviewResult | null>(null)
  const [patternMatches, setPatternMatches] = useState<PatternMatch[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (diff: string) => {
    setIsLoading(true)
    setError(null)
    setReview(null)

    try {
      const response = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ diff }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze code')
      }

      setReview(data.review)
      setPatternMatches(data.patternMatches)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setReview(null)
    setPatternMatches([])
    setError(null)
  }

  return (
    <main className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 flex items-center justify-center gap-3">
            <span className="text-4xl">🤖</span>
            CodeReviewAI
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Automated PR review suggestions powered by AI
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
          <DiffInput onSubmit={handleSubmit} isLoading={isLoading} />
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
            <p className="text-red-800 dark:text-red-200">{error}</p>
          </div>
        )}

        {review && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                Review Results
              </h2>
              <button
                onClick={handleReset}
                className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                Clear Results
              </button>
            </div>
            <ReviewOutput review={review} patternMatches={patternMatches} />
          </div>
        )}

        <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>Set OPENAI_API_KEY environment variable for AI-powered reviews</p>
          <p className="mt-1">Pattern-based analysis works without API key</p>
        </div>
      </div>
    </main>
  )
}
