'use client'

import { FileText } from 'lucide-react'

interface InputAreaProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

const EXAMPLES = [
  "Just launched our new AI feature that helps teams collaborate 3x faster. The feedback has been incredible - we're seeing 40% reduction in meeting time and 60% faster decision making. What started as a small experiment is now our most requested feature. Building in public is the way! #startup #AI",
  "Excited to share that we've reached 10,000 users! This journey started 6 months ago with just an idea and a lot of coffee. Thank you to everyone who believed in us. Here's to the next milestone! 🚀",
  "Hot take: The best code is the code you don't write. Before adding new features, ask yourself - can this be solved with better UX or simpler workflows? Sometimes the answer is yes, and your future self will thank you."
]

export default function InputArea({ value, onChange, disabled }: InputAreaProps) {
  const charCount = value.length
  
  const loadExample = (example: string) => {
    onChange(example)
  }

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary-400" />
          <h2 className="text-lg font-semibold text-white">Original Content</h2>
        </div>
        <span className={`text-sm ${charCount > 500 ? 'text-amber-400' : 'text-slate-500'}`}>
          {charCount.toLocaleString()} characters
        </span>
      </div>
      
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="Paste your blog post, tweet, or any content here and I'll help you repurpose it for different platforms..."
        className="w-full h-40 bg-slate-900 border border-slate-600 rounded-lg p-4 text-white placeholder-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
      />
      
      <div className="flex flex-wrap gap-2 mt-3 items-center">
        <span className="text-xs text-slate-500">Try an example:</span>
        {EXAMPLES.map((example, index) => (
          <button
            key={index}
            onClick={() => loadExample(example)}
            disabled={disabled}
            className="px-2 py-1 text-xs text-primary-400 bg-primary-500/10 rounded-md hover:bg-primary-500/20 transition-colors disabled:opacity-50"
          >
            Example {index + 1}
          </button>
        ))}
      </div>
    </div>
  )
}
