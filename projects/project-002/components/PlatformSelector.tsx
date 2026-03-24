'use client'

import { 
  Twitter, 
  Linkedin, 
  Instagram, 
  Video, 
  Mail, 
  Youtube,
  CheckSquare,
  Square
} from 'lucide-react'

export interface Platform {
  id: string
  name: string
  icon: React.ReactNode
  charLimit: number
  color: string
}

export const PLATFORMS: Platform[] = [
  { id: 'twitter', name: 'Twitter/X', icon: <Twitter className="w-5 h-5" />, charLimit: 280, color: 'bg-slate-900' },
  { id: 'linkedin', name: 'LinkedIn', icon: <Linkedin className="w-5 h-5" />, charLimit: 3000, color: 'bg-blue-600' },
  { id: 'instagram', name: 'Instagram', icon: <Instagram className="w-5 h-5" />, charLimit: 2200, color: 'bg-gradient-to-br from-purple-600 to-pink-500' },
  { id: 'tiktok', name: 'TikTok', icon: <Video className="w-5 h-5" />, charLimit: 2200, color: 'bg-slate-900' },
  { id: 'newsletter', name: 'Newsletter', icon: <Mail className="w-5 h-5" />, charLimit: 10000, color: 'bg-emerald-500' },
  { id: 'youtube', name: 'YouTube', icon: <Youtube className="w-5 h-5" />, charLimit: 5000, color: 'bg-red-600' },
]

interface PlatformSelectorProps {
  selected: string[]
  onChange: (selected: string[]) => void
  disabled?: boolean
}

export default function PlatformSelector({ selected, onChange, disabled }: PlatformSelectorProps) {
  const togglePlatform = (platformId: string) => {
    if (selected.includes(platformId)) {
      onChange(selected.filter(id => id !== platformId))
    } else {
      onChange([...selected, platformId])
    }
  }

  const selectAll = () => {
    onChange(PLATFORMS.map(p => p.id))
  }

  const deselectAll = () => {
    onChange([])
  }

  const allSelected = selected.length === PLATFORMS.length

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">Target Platforms</h2>
        <button
          onClick={allSelected ? deselectAll : selectAll}
          disabled={disabled}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-400 bg-slate-900 rounded-lg hover:bg-slate-700 transition-colors disabled:opacity-50"
        >
          {allSelected ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
          {allSelected ? 'Deselect All' : 'Select All'}
        </button>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {PLATFORMS.map((platform) => {
          const isSelected = selected.includes(platform.id)
          return (
            <button
              key={platform.id}
              onClick={() => togglePlatform(platform.id)}
              disabled={disabled}
              className={`
                flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all
                ${isSelected 
                  ? 'bg-primary-500/20 border-primary-500' 
                  : 'bg-slate-900 border-slate-600 hover:border-slate-500'
                }
                ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              <div className={`p-2 rounded-lg ${platform.color} text-white`}>
                {platform.icon}
              </div>
              <span className={`text-sm font-medium ${isSelected ? 'text-primary-400' : 'text-slate-400'}`}>
                {platform.name}
              </span>
              <span className="text-[10px] text-slate-500">
                {platform.charLimit.toLocaleString()} chars
              </span>
            </button>
          )
        })}
      </div>
      
      {selected.length > 0 && (
        <p className="text-xs text-slate-500 mt-3">
          {selected.length} platform{selected.length !== 1 ? 's' : ''} selected
        </p>
      )}
    </div>
  )
}
