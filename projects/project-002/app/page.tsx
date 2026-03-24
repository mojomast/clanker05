'use client'

import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import Header from '@/components/Header'
import InputArea from '@/components/InputArea'
import PlatformSelector from '@/components/PlatformSelector'
import OutputDisplay from '@/components/OutputDisplay'

export default function Home() {
  const [inputContent, setInputContent] = useState('')
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['twitter', 'linkedin'])
  const [outputs, setOutputs] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)

  const handleTransform = async () => {
    if (!inputContent || selectedPlatforms.length === 0) return

    setIsLoading(true)
    try {
      const response = await fetch('/api/transform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: inputContent, platforms: selectedPlatforms }),
      })
      const data = await response.json()
      setOutputs(data.results)
    } catch (error) {
      console.error('Transform failed:', error)
      const errorOutputs: Record<string, string> = {}
      selectedPlatforms.forEach(p => {
        errorOutputs[p] = `Error generating content for ${p}. Please try again.`
      })
      setOutputs(errorOutputs)
    } finally {
      setIsLoading(false)
    }
  }

  const canGenerate = inputContent.trim().length > 0 && selectedPlatforms.length > 0 && !isLoading

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <Header />
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="text-center space-y-2 mb-8">
          <h2 className="text-3xl font-bold text-white">
            Transform Your Content
          </h2>
          <p className="text-slate-400">
            Paste any content and instantly get versions optimized for each platform
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <InputArea 
              value={inputContent} 
              onChange={setInputContent}
              disabled={isLoading}
            />
            <PlatformSelector
              selected={selectedPlatforms}
              onChange={setSelectedPlatforms}
              disabled={isLoading}
            />
            <button
              onClick={handleTransform}
              disabled={!canGenerate}
              className={`
                w-full flex items-center justify-center gap-2 px-6 py-4 text-base font-semibold
                rounded-xl transition-all duration-200
                ${canGenerate 
                  ? 'bg-primary-500 text-white hover:bg-primary-600 shadow-lg shadow-primary-500/25' 
                  : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                }
              `}
            >
              <Sparkles className="w-5 h-5" />
              {isLoading ? 'Transforming...' : 'Transform Content'}
            </button>
          </div>
          
          <OutputDisplay outputs={outputs} isLoading={isLoading} />
        </div>

        <footer className="text-center text-xs text-slate-600 pt-8 pb-4">
          <p>Powered by AI • Built with Next.js & Tailwind CSS</p>
        </footer>
      </div>
    </main>
  )
}
