'use client'

import { ReviewResult, PatternMatch } from '@/lib/review'
import IssueList from './IssueList'

interface ReviewOutputProps {
  review: ReviewResult | null
  patternMatches: PatternMatch[]
}

export default function ReviewOutput({ review, patternMatches }: ReviewOutputProps) {
  if (!review) return null

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400'
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400'
    if (score >= 40) return 'text-orange-600 dark:text-orange-400'
    return 'text-red-600 dark:text-red-400'
  }

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-100 dark:bg-green-900/30'
    if (score >= 60) return 'bg-yellow-100 dark:bg-yellow-900/30'
    if (score >= 40) return 'bg-orange-100 dark:bg-orange-900/30'
    return 'bg-red-100 dark:bg-red-900/30'
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`p-4 rounded-lg ${getScoreBg(review.overallScore)}`}>
          <div className="text-sm text-gray-600 dark:text-gray-400">Overall Score</div>
          <div className={`text-3xl font-bold ${getScoreColor(review.overallScore)}`}>
            {review.overallScore}/100
          </div>
        </div>
        
        <div className="p-4 rounded-lg bg-gray-100 dark:bg-gray-800">
          <div className="text-sm text-gray-600 dark:text-gray-400">Issues Found</div>
          <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {review.issues.length}
          </div>
        </div>
        
        <div className="p-4 rounded-lg bg-gray-100 dark:bg-gray-800">
          <div className="text-sm text-gray-600 dark:text-gray-400">Pattern Matches</div>
          <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {patternMatches.length}
          </div>
        </div>
      </div>

      <div className="p-4 rounded-lg bg-gray-100 dark:bg-gray-800">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Summary</h3>
        <p className="text-gray-600 dark:text-gray-300">{review.summary}</p>
      </div>

      {review.issues.length > 0 && (
        <IssueList issues={review.issues} />
      )}

      {review.improvements.length > 0 && (
        <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
            💡 Suggestions for Improvement
          </h3>
          <ul className="space-y-2">
            {review.improvements.map((improvement, i) => (
              <li key={i} className="text-blue-800 dark:text-blue-200 flex items-start gap-2">
                <span className="text-blue-500 mt-1">•</span>
                {improvement}
              </li>
            ))}
          </ul>
        </div>
      )}

      {review.overallScore >= 80 && (
        <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
          <p className="text-green-800 dark:text-green-200 font-medium">
            ✅ This code looks good! Ready for review.
          </p>
        </div>
      )}
    </div>
  )
}
