'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, ExternalLink, Shield, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'
import Link from 'next/link'
import RiskBadge from '@/components/RiskBadge'
import { type Tool } from '@/lib/db'
import { getGovernanceRecommendations } from '@/lib/classify'

export default function ToolDetailPage({ params }: { params: { id: string } }) {
  const [tool, setTool] = useState<Tool | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTool = async () => {
      try {
        const res = await fetch(`/api/tools`)
        const tools: Tool[] = await res.json()
        const found = tools.find(t => t.id === parseInt(params.id))
        setTool(found || null)
      } catch (error) {
        console.error('Failed to fetch tool:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchTool()
  }, [params.id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted">Loading...</p>
      </div>
    )
  }

  if (!tool) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-12 h-12 mx-auto mb-4 text-muted" />
          <p className="text-lg">Tool not found</p>
          <Link href="/" className="btn btn-secondary mt-4">Back to Dashboard</Link>
        </div>
      </div>
    )
  }

  const recommendations = getGovernanceRecommendations(tool.risk_level)

  return (
    <div className="min-h-screen pb-12">
      <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container py-4">
          <Link href="/" className="flex items-center gap-2 text-muted hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="container mt-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold">{tool.name}</h1>
              <RiskBadge level={tool.risk_level} />
            </div>
            <p className="text-muted">{tool.category}</p>
          </div>
          <div className="flex gap-2">
            {tool.url && (
              <a href={tool.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                <ExternalLink className="w-4 h-4" />
                Visit
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 mb-6">
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Tool Information</h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted">Description</p>
                <p>{tool.description || 'No description available'}</p>
              </div>
              <div>
                <p className="text-sm text-muted">Department</p>
                <p>{tool.department || 'Unknown'}</p>
              </div>
              <div>
                <p className="text-sm text-muted">Data Access Level</p>
                <p>{tool.data_access || 'Unknown'}</p>
              </div>
              <div>
                <p className="text-sm text-muted">Users Count</p>
                <p>{tool.users_count || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted">Status</p>
                <div className="flex items-center gap-2">
                  {tool.status === 'active' && <CheckCircle className="w-4 h-4" style={{ color: 'var(--risk-low)' }} />}
                  {tool.status === 'investigating' && <AlertTriangle className="w-4 h-4" style={{ color: 'var(--risk-medium)' }} />}
                  {tool.status === 'approved' && <CheckCircle className="w-4 h-4" style={{ color: 'var(--risk-low)' }} />}
                  {tool.status === 'blocked' && <XCircle className="w-4 h-4" style={{ color: 'var(--risk-critical)' }} />}
                  <span className="capitalize">{tool.status}</span>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted">Discovered</p>
                <p>{new Date(tool.discovered_at).toLocaleDateString()}</p>
              </div>
              {tool.last_used && (
                <div>
                  <p className="text-sm text-muted">Last Used</p>
                  <p>{new Date(tool.last_used).toLocaleDateString()}</p>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Governance Recommendations</h2>
            <ul className="space-y-2">
              {recommendations.map((rec, index) => (
                <li key={index} className="flex items-start gap-2">
                  <Shield className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }} />
                  <span className="text-sm">{rec}</span>
                </li>
              ))}
            </ul>

            {tool.notes && (
              <div className="mt-6 pt-4 border-t border-zinc-800">
                <p className="text-sm text-muted mb-2">Notes</p>
                <p className="text-sm">{tool.notes}</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
