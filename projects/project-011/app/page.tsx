import Link from 'next/link'
import { getStats, getAllCategories, getAllPrompts } from '@/lib/prompts'

export default async function Dashboard() {
  const stats = getStats()
  const categories = getAllCategories()
  const prompts = getAllPrompts()

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Your team's prompt library at a glance</p>
        </div>
        <Link
          href="/prompts"
          className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
        >
          Browse Library
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-3xl font-bold text-primary-600">{stats.totalPrompts}</div>
          <div className="text-gray-600">Total Prompts</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-3xl font-bold text-primary-600">{stats.totalCategories}</div>
          <div className="text-gray-600">Categories</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-3xl font-bold text-primary-600">
            {prompts.reduce((acc, p) => acc + p.tags.length, 0)}
          </div>
          <div className="text-gray-600">Tags Used</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4">Prompts by Category</h2>
          {stats.categoryCounts.length > 0 ? (
            <div className="space-y-3">
              {stats.categoryCounts.map(({ category, count }) => {
                const cat = categories.find((c) => c.name === category)
                const percentage = stats.totalPrompts > 0
                  ? Math.round((count / stats.totalPrompts) * 100)
                  : 0
                return (
                  <div key={category} className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: cat?.color || '#0ea5e9' }}
                    />
                    <span className="flex-1 text-gray-700">{category}</span>
                    <span className="text-gray-500 text-sm">{count}</span>
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-500 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-gray-500">No prompts yet</p>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4">Recent Prompts</h2>
          {stats.recentPrompts.length > 0 ? (
            <div className="space-y-3">
              {stats.recentPrompts.map((prompt: any) => (
                <Link
                  key={prompt.id}
                  href={`/prompts?id=${prompt.id}`}
                  className="block p-3 rounded-lg hover:bg-gray-50 border border-gray-100"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">
                        {prompt.title}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {prompt.category} · by {prompt.author}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No prompts yet. Create your first one!</p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/prompts?new=true"
            className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
          >
            + New Prompt
          </Link>
          <Link
            href="/prompts?category=Writing"
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            Writing Prompts
          </Link>
          <Link
            href="/prompts?category=Code"
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            Code Prompts
          </Link>
        </div>
      </div>
    </div>
  )
}
