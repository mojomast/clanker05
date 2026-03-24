'use client'

import { useState } from 'react'
import { Copy, Check, Loader2 } from 'lucide-react'
import { PLATFORMS, type Platform } from './PlatformSelector'

interface OutputDisplayProps {
  outputs: Record<string, string>
  isLoading: boolean
}

function getPlatformInfo(platformId: string): Platform | undefined {
  return PLATFORMS.find(p => p.id === platformId)
}

export default function OutputDisplay({ outputs, isLoading }: OutputDisplayProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<string | null>(null)

  const copyToClipboard = async (text: string, platformId: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(platformId)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  if (isLoading) {
    return (
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 min-h-[300px] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-primary-400 animate-spin mx-auto" />
          <p className="text-slate-400 mt-4">Repurposing your content...</p>
        </div>
      </div>
    )
  }

  const platformIds = Object.keys(outputs)

  if (platformIds.length === 0) {
    return (
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 min-h-[300px] flex flex-col items-center justify-center text-center">
        <div className="p-4 bg-slate-900 rounded-full mb-4">
          <Copy className="w-8 h-8 text-slate-600" />
        </div>
        <p className="text-slate-500">
          Generated content will appear here
        </p>
        <p className="text-xs text-slate-600 mt-1">
          Select platforms and click Transform to start
        </p>
      </div>
    )
  }

  const tabs = platformIds
  const currentTab = activeTab || tabs[0]
  const currentOutput = outputs[currentTab]
  const currentPlatform = getPlatformInfo(currentTab)

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 space-y-4">
      <h2 className="text-lg font-semibold text-white">Transformed Content</h2>
      
      <div className="flex gap-1 p-1 bg-slate-900 rounded-lg overflow-x-auto">
        {tabs.map((tab) => {
          const platform = getPlatformInfo(tab)
          const isActive = tab === currentTab
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`
                flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md whitespace-nowrap transition-all
                ${isActive 
                  ? 'bg-slate-700 text-white' 
                  : 'text-slate-400 hover:text-white'
                }
              `}
            >
              <span className={`${platform?.color} p-1 rounded text-white`}>
                {platform?.icon}
              </span>
              <span className="hidden sm:inline">{platform?.name}</span>
            </button>
          )
        })}
      </div>

      {currentOutput && currentPlatform && (
        <div className="relative">
          <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 text-xs font-medium text-white rounded ${currentPlatform.color}`}>
                  {currentPlatform.name}
                </span>
                <span className="text-xs text-slate-500">
                  {currentOutput.length.toLocaleString()} / {currentPlatform.charLimit.toLocaleString()} chars
                </span>
              </div>
              <button
                onClick={() => copyToClipboard(currentOutput, currentTab)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-400 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors"
              >
                {copiedId === currentTab ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-green-400" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
            
            <p className="text-slate-300 text-sm whitespace-pre-wrap leading-relaxed">
              {currentOutput}
            </p>
            
            {currentOutput.length > currentPlatform.charLimit && (
              <p className="mt-2 text-xs text-amber-400 flex items-center gap-1">
                ⚠️ Content exceeds character limit by {(currentOutput.length - currentPlatform.charLimit).toLocaleString()} characters
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
