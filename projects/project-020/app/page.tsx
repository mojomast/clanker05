'use client';

import { useState, useEffect } from 'react';
import QRGenerator from '@/components/QRGenerator';
import QRHistory from '@/components/QRHistory';
import QRPreview from '@/components/QRPreview';

export interface QRCodeData {
  id: string;
  type: 'url' | 'text' | 'vcard' | 'wifi';
  content: string;
  name: string | null;
  foreground_color: string;
  background_color: string;
  size: number;
  created_at: string;
  scan_count: number;
}

export default function Home() {
  const [history, setHistory] = useState<QRCodeData[]>([]);
  const [selectedQR, setSelectedQR] = useState<QRCodeData | null>(null);
  const [activeTab, setActiveTab] = useState<'generator' | 'history'>('generator');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      const data = await res.json();
      setHistory(data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    }
  };

  const handleQRCreated = (qr: QRCodeData) => {
    setHistory(prev => [qr, ...prev]);
    setSelectedQR(qr);
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/history?id=${id}`, { method: 'DELETE' });
      setHistory(prev => prev.filter(qr => qr.id !== id));
      if (selectedQR?.id === id) {
        setSelectedQR(null);
      }
    } catch (error) {
      console.error('Failed to delete:', error);
    }
  };

  const handleSelect = (qr: QRCodeData) => {
    setSelectedQR(qr);
  };

  return (
    <main className="min-h-screen">
      <header className="bg-primary-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">QR Code Generator</h1>
          <p className="text-primary-100 mt-1">Create, customize, and track QR codes</p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('generator')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'generator'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Generator
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'history'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            History ({history.length})
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {activeTab === 'generator' ? (
              <QRGenerator onCreated={handleQRCreated} />
            ) : (
              <QRHistory
                history={history}
                onSelect={handleSelect}
                onDelete={handleDelete}
                selectedId={selectedQR?.id}
              />
            )}
          </div>

          <div className="lg:col-span-1">
            <QRPreview qrCode={selectedQR} />
          </div>
        </div>
      </div>
    </main>
  );
}
