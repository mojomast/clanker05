'use client'

import { useState } from 'react'
import Encoder from '@/components/Encoder'
import Decoder from '@/components/Decoder'
import ImageConverter from '@/components/ImageConverter'
import BulkConverter from '@/components/BulkConverter'

type Tab = 'encode' | 'decode' | 'image' | 'bulk'

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('encode')

  const tabs: { id: Tab; label: string }[] = [
    { id: 'encode', label: 'Encoder' },
    { id: 'decode', label: 'Decoder' },
    { id: 'image', label: 'Image Converter' },
    { id: 'bulk', label: 'Bulk Convert' },
  ]

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Base64 Encoder/Decoder
          </h1>
          <p className="text-gray-600">
            Convert text and images to/from Base64 format
          </p>
        </header>

        <div className="card">
          <nav className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 pb-4">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                  activeTab === tab.id
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="mt-4">
            {activeTab === 'encode' && <Encoder />}
            {activeTab === 'decode' && <Decoder />}
            {activeTab === 'image' && <ImageConverter />}
            {activeTab === 'bulk' && <BulkConverter />}
          </div>
        </div>

        <footer className="text-center mt-8 text-gray-500 text-sm">
          <p>All conversions happen locally in your browser</p>
        </footer>
      </div>
    </main>
  )
}
