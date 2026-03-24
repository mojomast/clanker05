'use client'

import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  type ChartOptions
} from 'chart.js'
import type { Tool } from '@/lib/db'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

interface UsageChartProps {
  tools: Tool[]
  stats: {
    byCategory: Array<{ category: string; count: number; users: number }>
    byDepartment: Array<{ department: string; count: number }>
  }
}

export default function UsageChart({ tools, stats }: UsageChartProps) {
  const sortedByUsers = [...stats.byCategory]
    .sort((a, b) => (b.users || 0) - (a.users || 0))
    .slice(0, 6)

  const chartData = {
    labels: sortedByUsers.map(c => c.category),
    datasets: [
      {
        label: 'Tools',
        data: sortedByUsers.map(c => c.count),
        backgroundColor: 'rgba(99, 102, 241, 0.8)',
        borderRadius: 4
      },
      {
        label: 'Users',
        data: sortedByUsers.map(c => c.users || 0),
        backgroundColor: 'rgba(34, 197, 94, 0.6)',
        borderRadius: 4
      }
    ]
  }

  const options: ChartOptions<'bar'> = {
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
    },
    scales: {
      x: {
        ticks: { color: '#71717a' },
        grid: { color: 'rgba(39, 39, 42, 0.5)' }
      },
      y: {
        ticks: { color: '#71717a' },
        grid: { color: 'rgba(39, 39, 42, 0.5)' }
      }
    }
  }

  const departmentStats = [...stats.byDepartment]
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  const totalUsers = tools.reduce((sum, t) => sum + (t.users_count || 0), 0)

  return (
    <div className="card">
      <h2 className="text-lg font-semibold mb-4">Usage Overview</h2>
      
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted">Total Estimated Users</span>
          <span className="text-xl font-bold">{totalUsers}</span>
        </div>
      </div>

      <div style={{ height: '200px' }}>
        {sortedByUsers.length > 0 ? (
          <Bar data={chartData} options={options} />
        ) : (
          <div className="h-full flex items-center justify-center text-muted text-sm">
            No usage data yet
          </div>
        )}
      </div>

      {departmentStats.length > 0 && (
        <div className="mt-4 pt-4 border-t border-zinc-800">
          <h3 className="text-sm font-medium text-muted mb-3">By Department</h3>
          <div className="space-y-2">
            {departmentStats.map(dept => (
              <div key={dept.department} className="flex items-center justify-between text-sm">
                <span>{dept.department}</span>
                <span className="text-muted">{dept.count} tools</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
