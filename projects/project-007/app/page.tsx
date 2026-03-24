'use client'

import { useState, useEffect } from 'react'
import { Shield, AlertTriangle, CheckCircle, Activity, Plus, Search } from 'lucide-react'
import RiskDashboard from '@/components/RiskDashboard'
import ToolList from '@/components/ToolList'
import UsageChart from '@/components/UsageChart'
import AddToolForm from '@/components/AddToolForm'
import { type Tool } from '@/lib/db'

export default function Home() {
  const [tools, setTools] = useState<Tool[]>([])
  const [stats, setStats] = useState({
    totalTools: 0,
    activeTools: 0,
    highRisk: 0,
    criticalRisk: 0,
    byRiskLevel: [] as Array<{ risk_level: string; count: number }>,
    byCategory: [] as Array<{ category: string; count: number; users: number }>,
    byDepartment: [] as Array<{ department: string; count: number }>
  })
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const fetchData = async () => {
    try {
      const [toolsRes, statsRes] = await Promise.all([
        fetch('/api/tools'),
        fetch('/api/tools?action=stats')
      ])
      const toolsData = await toolsRes.json()
      const statsData = await statsRes.json()
      setTools(toolsData)
      setStats(statsData)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleToolAdded = () => {
    setShowAddForm(false)
    fetchData()
  }

  const handleToolDeleted = async (id: number) => {
    if (!confirm('Are you sure you want to delete this tool?')) return
    try {
      await fetch(`/api/tools?id=${id}`, { method: 'DELETE' })
      fetchData()
    } catch (error) {
      console.error('Failed to delete tool:', error)
    }
  }

  const filteredTools = tools.filter(tool => 
    tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tool.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tool.department?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-12 h-12 mx-auto mb-4 animate-pulse" style={{ color: 'var(--accent)' }} />
          <p className="text-muted">Loading ShadowGuard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-12">
      <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8" style={{ color: 'var(--accent)' }} />
              <div>
                <h1 className="text-xl font-bold">ShadowGuard</h1>
                <p className="text-sm text-muted">AI Discovery & Governance</p>
              </div>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="btn btn-primary"
            >
              <Plus className="w-4 h-4" />
              Add Tool
            </button>
          </div>
        </div>
      </header>

      <main className="container mt-6">
        {showAddForm && (
          <div className="mb-6">
            <AddToolForm onToolAdded={handleToolAdded} onCancel={() => setShowAddForm(false)} />
          </div>
        )}

        <div className="grid grid-cols-4 mb-6">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted mb-1">Total AI Tools</p>
                <p className="text-2xl font-bold">{stats.totalTools}</p>
              </div>
              <Activity className="w-8 h-8" style={{ color: 'var(--accent)' }} />
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted mb-1">Active Tools</p>
                <p className="text-2xl font-bold">{stats.activeTools}</p>
              </div>
              <CheckCircle className="w-8 h-8" style={{ color: 'var(--risk-low)' }} />
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted mb-1">High Risk</p>
                <p className="text-2xl font-bold">{stats.highRisk}</p>
              </div>
              <AlertTriangle className="w-8 h-8" style={{ color: 'var(--risk-high)' }} />
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted mb-1">Critical Risk</p>
                <p className="text-2xl font-bold">{stats.criticalRisk}</p>
              </div>
              <AlertTriangle className="w-8 h-8" style={{ color: 'var(--risk-critical)' }} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 mb-6">
          <RiskDashboard stats={stats} />
          <UsageChart tools={tools} stats={stats} />
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Discovered AI Tools</h2>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted" />
              <input
                type="text"
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                style={{ width: '250px' }}
              />
            </div>
          </div>
          <ToolList tools={filteredTools} onDelete={handleToolDeleted} />
        </div>
      </main>
    </div>
  )
}
