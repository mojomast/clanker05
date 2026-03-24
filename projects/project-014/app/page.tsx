'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import EndpointList from '@/components/EndpointList';
import UptimeChart from '@/components/UptimeChart';
import AlertHistory from '@/components/AlertHistory';
import { EndpointStats, Alert } from '@/lib/db';

export default function Dashboard() {
  const [stats, setStats] = useState<EndpointStats[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEndpoint, setSelectedEndpoint] = useState<number | null>(null);
  const [uptimeData, setUptimeData] = useState<{ time: string; value: number }[]>([]);
  const [responseData, setResponseData] = useState<{ time: string; value: number }[]>([]);

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, alertsRes] = await Promise.all([
        fetch('/api/endpoints'),
        fetch('/api/alerts'),
      ]);
      const statsData = await statsRes.json();
      const alertsData = await alertsRes.json();
      
      setStats(statsData);
      setAlerts(alertsData);
      
      if (statsData.length > 0 && selectedEndpoint === null) {
        setSelectedEndpoint(statsData[0].endpoint.id);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedEndpoint]);

  const fetchChartData = useCallback(async () => {
    if (selectedEndpoint === null) return;
    
    try {
      const [uptimeRes, responseRes] = await Promise.all([
        fetch(`/api/endpoints/${selectedEndpoint}/uptime`),
        fetch(`/api/endpoints/${selectedEndpoint}/response`),
      ]);
      setUptimeData(await uptimeRes.json());
      setResponseData(await responseRes.json());
    } catch (error) {
      console.error('Failed to fetch chart data:', error);
    }
  }, [selectedEndpoint]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  useEffect(() => {
    fetchChartData();
  }, [fetchChartData]);

  const handleRefresh = () => fetchData();
  
  const handleEdit = (endpoint: any) => {
    window.location.href = `/endpoints?edit=${endpoint.id}`;
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this endpoint?')) return;
    
    try {
      await fetch(`/api/endpoints/${id}`, { method: 'DELETE' });
      fetchData();
      if (selectedEndpoint === id) {
        setSelectedEndpoint(null);
      }
    } catch (error) {
      console.error('Failed to delete endpoint:', error);
    }
  };

  const handleRunCheck = async () => {
    try {
      await fetch('/api/check', { method: 'POST' });
      setTimeout(fetchData, 1000);
    } catch (error) {
      console.error('Failed to run checks:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  const overallUptime = stats.length > 0
    ? stats.reduce((sum, s) => sum + s.uptimePercentage, 0) / stats.length
    : 100;

  const totalChecks = stats.reduce((sum, s) => sum + s.totalChecks, 0);
  const upEndpoints = stats.filter(s => s.lastCheck?.status === 'up').length;

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">API Health Monitor</h1>
            <div className="flex items-center gap-4">
              <button
                onClick={handleRunCheck}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Run Check Now
              </button>
              <Link
                href="/endpoints"
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Add Endpoint
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-white border rounded-lg p-4 shadow-sm">
            <div className="text-sm text-gray-500">Overall Uptime</div>
            <div className={`text-3xl font-bold ${overallUptime >= 99 ? 'text-green-600' : overallUptime >= 95 ? 'text-yellow-600' : 'text-red-600'}`}>
              {overallUptime.toFixed(1)}%
            </div>
          </div>
          <div className="bg-white border rounded-lg p-4 shadow-sm">
            <div className="text-sm text-gray-500">Endpoints</div>
            <div className="text-3xl font-bold text-gray-900">{stats.length}</div>
          </div>
          <div className="bg-white border rounded-lg p-4 shadow-sm">
            <div className="text-sm text-gray-500">Status</div>
            <div className="text-3xl font-bold text-green-600">
              {upEndpoints}/{stats.length} Up
            </div>
          </div>
          <div className="bg-white border rounded-lg p-4 shadow-sm">
            <div className="text-sm text-gray-500">Total Checks (24h)</div>
            <div className="text-3xl font-bold text-gray-900">{totalChecks}</div>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-4">Endpoints</h2>
          <EndpointList
            stats={stats}
            onRefresh={handleRefresh}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>

        {stats.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-4">Charts</h2>
            <div className="flex gap-4 mb-4">
              <select
                value={selectedEndpoint || ''}
                onChange={(e) => setSelectedEndpoint(Number(e.target.value))}
                className="px-3 py-2 border rounded"
              >
                {stats.map(s => (
                  <option key={s.endpoint.id} value={s.endpoint.id}>
                    {s.endpoint.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <UptimeChart
                data={uptimeData}
                title="Uptime (Last 24h)"
                yAxisLabel="Uptime %"
              />
              <UptimeChart
                data={responseData}
                title="Response Time (Last 24h)"
                color="rgb(59, 130, 246)"
                yAxisLabel="ms"
              />
            </div>
          </div>
        )}

        <div>
          <h2 className="text-lg font-semibold mb-4">Recent Alerts</h2>
          <AlertHistory alerts={alerts} />
        </div>
      </main>
    </div>
  );
}
