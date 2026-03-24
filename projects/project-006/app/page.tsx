'use client'

import { useState, useEffect } from 'react'
import { Mic, Search, RefreshCw } from 'lucide-react'
import VoiceRecorder from '@/components/VoiceRecorder'
import MemoList from '@/components/MemoList'
import SearchBar from '@/components/SearchBar'
import { Memo, getAllMemos, searchMemos, initDB } from '@/lib/db'

export default function Home() {
  const [memos, setMemos] = useState<Memo[]>([])
  const [isRecording, setIsRecording] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    initDB().then(() => {
      loadMemos()
      setIsLoaded(true)
    })
  }, [])

  const loadMemos = async () => {
    const allMemos = await getAllMemos()
    setMemos(allMemos.sort((a, b) => b.createdAt - a.createdAt))
  }

  const handleSearch = async (query: string) => {
    setSearchQuery(query)
    if (query.trim()) {
      const results = await searchMemos(query)
      setMemos(results.sort((a, b) => b.createdAt - a.createdAt))
    } else {
      loadMemos()
    }
  }

  const handleRecordingStart = () => setIsRecording(true)
  const handleRecordingEnd = () => {
    setIsRecording(false)
    loadMemos()
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="w-8 h-8 animate-spin text-purple-400" />
      </div>
    )
  }

  return (
    <main className="container mx-auto px-4 py-8 max-w-4xl">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
          Whispr
        </h1>
        <p className="text-gray-400">Private voice memos, transcribed locally</p>
      </header>

      <div className="flex flex-col items-center gap-6">
        <VoiceRecorder 
          onRecordingStart={handleRecordingStart}
          onRecordingEnd={handleRecordingEnd}
          isRecording={isRecording}
        />

        <SearchBar onSearch={handleSearch} />

        <div className="w-full">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-200">
              {searchQuery ? `Results for "${searchQuery}"` : 'Your Memos'}
            </h2>
            <span className="text-sm text-gray-500">{memos.length} memos</span>
          </div>
          <MemoList memos={memos} onUpdate={loadMemos} />
        </div>
      </div>
    </main>
  )
}
