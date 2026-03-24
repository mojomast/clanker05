'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'

interface AbandonmentChartProps {
  data: Array<{ date: string; count: number }>
  stats: {
    totalAbandonments: number
    recovered: number
    recoveryRate: number
    withEmail: number
  }
}

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444']

export default function AbandonmentChart({ data, stats }: AbandonmentChartProps) {
  const pieData = [
    { name: 'Recovered', value: stats.recovered },
    { name: 'Pending', value: stats.totalAbandonments - stats.recovered }
  ].filter(d => d.value > 0)

  const emailData = [
    { name: 'With Email', value: stats.withEmail },
    { name: 'No Email', value: stats.totalAbandonments - stats.withEmail }
  ].filter(d => d.value > 0)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow border">
          <p className="text-sm text-gray-500">Total Abandonments</p>
          <p className="text-2xl font-bold text-gray-900">{stats.totalAbandonments}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <p className="text-sm text-gray-500">Recovered</p>
          <p className="text-2xl font-bold text-green-600">{stats.recovered}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <p className="text-sm text-gray-500">Recovery Rate</p>
          <p className="text-2xl font-bold text-indigo-600">{stats.recoveryRate}%</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <p className="text-sm text-gray-500">With Email</p>
          <p className="text-2xl font-bold text-amber-600">{stats.withEmail}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-lg shadow border">
          <h3 className="font-semibold mb-4">Abandonments Over Time</h3>
          {data.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-8">No data yet</p>
          )}
        </div>

        <div className="bg-white p-4 rounded-lg shadow border">
          <h3 className="font-semibold mb-4">Recovery Status</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-8">No data yet</p>
          )}
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow border">
        <h3 className="font-semibold mb-4">Email Capture Rate</h3>
        {emailData.length > 0 ? (
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={emailData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#6366f1" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 text-center py-8">No data yet</p>
        )}
      </div>
    </div>
  )
}
