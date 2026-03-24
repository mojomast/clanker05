'use client'

import { Pie } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  type ChartOptions
} from 'chart.js'
import RiskBadge from './RiskBadge'
import type { RiskLevel } from '@/lib/classify'

ChartJS.register(ArcElement, Tooltip, Legend)

interface RiskDashboardProps {
  stats: {
    totalTools: number
    activeTools: number
    highRisk: number
    criticalRisk: number
    byRiskLevel: Array<{ risk_level: string; count: number }>
    byCategory: Array<{ category: string; count: number; users: number }>
    byDepartment: Array<{ department: string; count: number }>
  }
}

const riskColors: Record<RiskLevel, string> = {
  low: '#22c55e',
  medium: '#eab308',
  high: '#f97316',
  critical: '#ef4444'
}

export default function RiskDashboard({ stats }: RiskDashboardProps) {
  const riskLevelMap = new Map<string, number>()
  stats.byRiskLevel.forEach(item => {
    riskLevelMap.set(item.risk_level, item.count)
  })

  const chartData = {
    labels: ['Critical', 'High', 'Medium', 'Low'],
    datasets: [
      {
        data: [
          riskLevelMap.get('critical') || 0,
          riskLevelMap.get('high') || 0,
          riskLevelMap.get('medium') || 0,
          riskLevelMap.get('low') || 0
        ],
        backgroundColor: [
          riskColors.critical,
          riskColors.high,
          riskColors.medium,
          riskColors.low
        ],
        borderColor: '#18181b',
        borderWidth: 2
      }
    ]
  }

  const options: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#e4e4e7',
          padding: 15,
          font: {
            size: 12
          }
        }
      }
    }
  }

  const topCategories = [...stats.byCategory]
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  return (
    <div className="card">
      <h2 className="text-lg font-semibold mb-4">Risk Distribution</h2>
      
      <div className="flex gap-6">
        <div style={{ width: '180px', height: '180px' }}>
          {stats.totalTools > 0 ? (
            <Pie data={chartData} options={options} />
          ) : (
            <div className="h-full flex items-center justify-center text-muted text-sm">
              No tools yet
            </div>
          )}
        </div>
        
        <div className="flex-1">
          <h3 className="text-sm font-medium text-muted mb-3">Risk Levels</h3>
          <div className="space-y-2">
            {(['critical', 'high', 'medium', 'low'] as RiskLevel[]).map(level => (
              <div key={level} className="flex items-center justify-between">
                <RiskBadge level={level} size="sm" />
                <span className="text-sm">
                  {riskLevelMap.get(level) || 0} tools
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {topCategories.length > 0 && (
        <div className="mt-6 pt-4 border-t border-zinc-800">
          <h3 className="text-sm font-medium text-muted mb-3">Top Categories</h3>
          <div className="space-y-2">
            {topCategories.map(cat => (
              <div key={cat.category} className="flex items-center justify-between text-sm">
                <span>{cat.category}</span>
                <span className="text-muted">{cat.count} tools</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
