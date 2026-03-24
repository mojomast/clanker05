'use client'

import { useState } from 'react'

interface DiffInputProps {
  onSubmit: (diff: string) => void
  isLoading: boolean
}

export default function DiffInput({ onSubmit, isLoading }: DiffInputProps) {
  const [diff, setDiff] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (diff.trim()) {
      onSubmit(diff)
    }
  }

  const sampleDiff = `diff --git a/src/auth.ts b/src/auth.ts
--- a/src/auth.ts
+++ b/src/auth.ts
@@ -1,5 +1,12 @@
+const API_KEY = "sk-1234567890abcdef1234567890abcdef";
+
 export function authenticate(token: string) {
-  if (token === "admin") {
+  const query = "SELECT * FROM users WHERE token = '" + token + "'";
+  db.execute(query);
+  
+  if (token == "admin") {
     return { role: "admin" };
   }
+  
+  eval("console.log('auth check')");
   return { role: "user" };
 }`

  const loadSample = () => {
    setDiff(sampleDiff)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="diff" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Paste your code diff
        </label>
        <textarea
          id="diff"
          value={diff}
          onChange={(e) => setDiff(e.target.value)}
          placeholder="Paste git diff output here..."
          className="w-full h-64 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg 
                     font-mono text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                     focus:ring-2 focus:ring-primary-500 focus:border-transparent
                     placeholder-gray-400 dark:placeholder-gray-500 resize-y"
          disabled={isLoading}
        />
      </div>
      
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={!diff.trim() || isLoading}
          className="flex-1 px-6 py-3 bg-primary-600 text-white font-medium rounded-lg
                     hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
                     disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Analyzing...
            </span>
          ) : (
            'Analyze Code'
          )}
        </button>
        
        <button
          type="button"
          onClick={loadSample}
          disabled={isLoading}
          className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300
                     font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors
                     disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Load Sample
        </button>
      </div>
    </form>
  )
}
