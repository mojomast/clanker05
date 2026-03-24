'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import PromptCard from '@/components/PromptCard'
import PromptForm from '@/components/PromptForm'
import SearchBar from '@/components/SearchBar'
import {
  getAllPrompts,
  searchPrompts,
  getPromptsByCategory,
  getPromptsByTag,
  createPrompt,
  deletePrompt,
  getAllCategories,
  getAllTags,
  type Prompt,
  type Category,
} from '@/lib/prompts'

function PromptsPageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [prompts, setPrompts] = useState<Prompt[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedTag, setSelectedTag] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState('')
  const [notification, setNotification] = useState<{ type: string; message: string } | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [promptsData, categoriesData, tagsData] = await Promise.all([
          Promise.resolve(getAllPrompts()),
          Promise.resolve(getAllCategories()),
          Promise.resolve(getAllTags()),
        ])
        setPrompts(promptsData)
        setCategories(categoriesData)
        setTags(tagsData)

        const newParam = searchParams.get('new')
        if (newParam === 'true') {
          setShowForm(true)
        }

        const categoryParam = searchParams.get('category')
        if (categoryParam) {
          setSelectedCategory(categoryParam)
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [searchParams])

  useEffect(() => {
    filterPrompts()
  }, [selectedCategory, selectedTag, searchQuery])

  const filterPrompts = async () => {
    setLoading(true)
    try {
      let filtered: Prompt[]
      
      if (searchQuery) {
        filtered = searchPrompts(searchQuery)
      } else if (selectedTag) {
        filtered = getPromptsByTag(selectedTag)
      } else if (selectedCategory) {
        filtered = getPromptsByCategory(selectedCategory)
      } else {
        filtered = getAllPrompts()
      }
      
      setPrompts(filtered)
    } catch (error) {
      console.error('Error filtering prompts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePrompt = async (data: {
    title: string
    content: string
    category: string
    tags: string[]
    author: string
  }) => {
    try {
      const newPrompt = createPrompt(data)
      setTags(getAllTags())
      setShowForm(false)
      setNotification({ type: 'success', message: 'Prompt created successfully!' })
      filterPrompts()
      setTimeout(() => setNotification(null), 3000)
    } catch (error) {
      setNotification({ type: 'error', message: 'Failed to create prompt' })
    }
  }

  const handleDeletePrompt = async (id: string) => {
    if (!confirm('Are you sure you want to delete this prompt?')) return
    
    try {
      deletePrompt(id)
      setTags(getAllTags())
      setNotification({ type: 'success', message: 'Prompt deleted' })
      filterPrompts()
      setTimeout(() => setNotification(null), 3000)
    } catch (error) {
      setNotification({ type: 'error', message: 'Failed to delete prompt' })
    }
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    setSelectedCategory('')
    setSelectedTag('')
  }

  const handleTagSelect = (tag: string) => {
    setSelectedTag(tag)
    setSelectedCategory('')
    setSearchQuery('')
  }

  const handleCopy = () => {
    setNotification({ type: 'success', message: 'Copied to clipboard!' })
    setTimeout(() => setNotification(null), 2000)
  }

  const clearFilters = () => {
    setSelectedCategory('')
    setSelectedTag('')
    setSearchQuery('')
    router.push('/prompts')
  }

  if (loading && prompts.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Prompt Library</h1>
          <p className="text-gray-600">
            {prompts.length} prompt{prompts.length !== 1 ? 's' : ''} in your library
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
        >
          {showForm ? 'Cancel' : '+ New Prompt'}
        </button>
      </div>

      {notification && (
        <div
          className={`p-4 rounded-lg ${
            notification.type === 'success'
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-700'
          }`}
        >
          {notification.message}
        </div>
      )}

      {showForm && (
        <PromptForm
          onSubmit={handleCreatePrompt}
          onCancel={() => setShowForm(false)}
          categories={categories}
        />
      )}

      <SearchBar
        onSearch={handleSearch}
        tags={tags}
        onTagSelect={handleTagSelect}
        selectedTag={selectedTag}
        placeholder="Search prompts by title, content, or tags..."
      />

      <div className="flex flex-wrap gap-2">
        <button
          onClick={clearFilters}
          className={`px-3 py-1.5 rounded-full text-sm font-medium ${
            !selectedCategory && !selectedTag
              ? 'bg-primary-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              setSelectedCategory(selectedCategory === cat.name ? '' : cat.name)
              setSelectedTag('')
              setSearchQuery('')
            }}
            className={`px-3 py-1.5 rounded-full text-sm font-medium ${
              selectedCategory === cat.name
                ? 'text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            style={
              selectedCategory === cat.name
                ? { backgroundColor: cat.color }
                : {}
            }
          >
            {cat.name}
          </button>
        ))}
      </div>

      {prompts.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <div className="text-gray-500 mb-4">No prompts found</div>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
          >
            Create your first prompt
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {prompts.map((prompt) => (
            <PromptCard
              key={prompt.id}
              {...prompt}
              onCopy={handleCopy}
              onDelete={handleDeletePrompt}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default function PromptsPage() {
  return (
    <Suspense fallback={<div className="text-center py-12">Loading...</div>}>
      <PromptsPageContent />
    </Suspense>
  )
}
