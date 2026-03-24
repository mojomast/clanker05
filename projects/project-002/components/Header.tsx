import { Github, Recycle } from 'lucide-react'
import Link from 'next/link'

export default function Header() {
  return (
    <header className="w-full border-b border-slate-700 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary-500 rounded-lg">
            <Recycle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">
              RepurposeFlow
            </h1>
            <p className="text-xs text-slate-400">
              AI-Powered Content Repurposing
            </p>
          </div>
        </div>
        
        <Link
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors rounded-lg hover:bg-slate-800"
        >
          <Github className="w-5 h-5" />
          <span className="hidden sm:inline">View on GitHub</span>
        </Link>
      </div>
    </header>
  )
}
