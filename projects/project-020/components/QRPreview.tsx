'use client';

import { useState, useEffect } from 'react';
import type { QRCodeData } from '@/app/page';

interface QRPreviewProps {
  qrCode: QRCodeData | null;
}

interface QRCodeResponse extends QRCodeData {
  qrImage: string;
  format: string;
}

export default function QRPreview({ qrCode }: QRPreviewProps) {
  const [qrData, setQrData] = useState<QRCodeResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState<'png' | 'svg'>('png');

  useEffect(() => {
    if (qrCode) {
      fetchQRImage();
    } else {
      setQrData(null);
    }
  }, [qrCode]);

  const fetchQRImage = async (format: 'png' | 'svg' = 'png') => {
    if (!qrCode) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/qrcode?id=${qrCode.id}&format=${format}`);
      const data = await res.json();
      setQrData(data);
    } catch (error) {
      console.error('Error fetching QR image:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (format: 'png' | 'svg') => {
    if (!qrCode) return;
    
    try {
      const res = await fetch(`/api/qrcode?id=${qrCode.id}&format=${format}`);
      const data = await res.json();
      
      let blob: Blob;
      let filename: string;
      
      if (format === 'svg') {
        blob = new Blob([data.qrImage], { type: 'image/svg+xml' });
        filename = `qrcode-${qrCode.id}.svg`;
      } else {
        const base64 = data.qrImage.split(',')[1];
        const byteCharacters = atob(base64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        blob = new Blob([byteArray], { type: 'image/png' });
        filename = `qrcode-${qrCode.id}.png`;
      }
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!qrCode) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 sticky top-4">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Preview</h2>
        <div className="text-center py-12 text-gray-500">
          <svg className="w-24 h-24 mx-auto mb-4 text-gray-200" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 11h8V3H3v8zm2-6h4v4H5V5zm8-2v8h8V3h-8zm6 6h-4V5h4v4zM3 21h8v-8H3v8zm2-6h4v4H5v-4zm13-2h-2v2h2v-2zm2 0h2v2h-2v-2zm-2 4h-2v2h2v-2zm2 0h2v2h-2v-2z"/>
          </svg>
          <p>Generate or select a QR code</p>
          <p className="text-sm mt-1">to see the preview here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 sticky top-4">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Preview</h2>
      
      <div className="flex justify-center mb-6">
        <div 
          className="p-4 rounded-lg"
          style={{ backgroundColor: qrCode.background_color }}
        >
          {loading ? (
            <div className="w-48 h-48 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : qrData?.qrImage ? (
            qrData.format === 'svg' ? (
              <div 
                className="w-48 h-48"
                dangerouslySetInnerHTML={{ __html: qrData.qrImage }}
              />
            ) : (
              <img 
                src={qrData.qrImage} 
                alt="QR Code" 
                className="w-48 h-48"
              />
            )
          ) : null}
        </div>
      </div>

      <div className="space-y-3 mb-6">
        {qrCode.name && (
          <div>
            <span className="text-sm text-gray-500">Name</span>
            <p className="font-medium text-gray-800">{qrCode.name}</p>
          </div>
        )}
        <div>
          <span className="text-sm text-gray-500">Type</span>
          <p className="font-medium text-gray-800 capitalize">{qrCode.type}</p>
        </div>
        <div>
          <span className="text-sm text-gray-500">Size</span>
          <p className="font-medium text-gray-800">{qrCode.size}x{qrCode.size}px</p>
        </div>
        <div>
          <span className="text-sm text-gray-500">Created</span>
          <p className="font-medium text-gray-800">{formatDate(qrCode.created_at)}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">Scans</span>
          <span className="bg-primary-100 text-primary-700 px-2 py-0.5 rounded text-sm font-medium">
            {qrCode.scan_count}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            onClick={() => handleDownload('png')}
            className="flex items-center justify-center gap-2 bg-primary-600 text-white py-2.5 px-4 rounded-lg font-medium hover:bg-primary-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            PNG
          </button>
          <button
            onClick={() => handleDownload('svg')}
            className="flex items-center justify-center gap-2 bg-gray-600 text-white py-2.5 px-4 rounded-lg font-medium hover:bg-gray-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            SVG
          </button>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-blue-500 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <div>
              <h3 className="font-medium text-blue-800">Analytics</h3>
              <p className="text-sm text-blue-600 mt-1">
                Scan tracking is active. View detailed analytics in the dashboard.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
