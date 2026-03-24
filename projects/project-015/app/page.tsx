'use client';

import { useState, useEffect } from 'react';
import { Widget, Testimonial } from '@/lib/testimonials';
import TestimonialCard from '@/components/TestimonialCard';
import WidgetPreview from '@/components/WidgetPreview';
import EmbedCode from '@/components/EmbedCode';

export default function Dashboard() {
  const [widgets, setWidgets] = useState<Widget[]>([]);
  const [selectedWidget, setSelectedWidget] = useState<Widget | null>(null);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [showNewWidget, setShowNewWidget] = useState(false);
  const [widgetName, setWidgetName] = useState('');
  const [activeTab, setActiveTab] = useState<'testimonials' | 'preview' | 'embed'>('testimonials');

  useEffect(() => {
    fetchWidgets();
  }, []);

  useEffect(() => {
    if (selectedWidget) {
      fetchTestimonials(selectedWidget.id);
    }
  }, [selectedWidget]);

  const fetchWidgets = async () => {
    const res = await fetch('/api/widgets');
    const data = await res.json();
    setWidgets(data.widgets);
    if (data.widgets.length > 0 && !selectedWidget) {
      setSelectedWidget(data.widgets[0]);
    }
  };

  const fetchTestimonials = async (widgetId: string) => {
    const res = await fetch(`/api/testimonials?widgetId=${widgetId}`);
    const data = await res.json();
    setTestimonials(data.testimonials);
  };

  const createWidget = async () => {
    if (!widgetName.trim()) return;
    
    const res = await fetch('/api/widgets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: widgetName }),
    });
    
    const data = await res.json();
    setWidgets([data.widget, ...widgets]);
    setSelectedWidget(data.widget);
    setWidgetName('');
    setShowNewWidget(false);
  };

  const handleApprove = async (id: string) => {
    await fetch(`/api/testimonials?id=${id}&action=approve`, { method: 'PATCH' });
    if (selectedWidget) {
      fetchTestimonials(selectedWidget.id);
    }
  };

  const handleReject = async (id: string) => {
    await fetch(`/api/testimonials?id=${id}&action=reject`, { method: 'PATCH' });
    if (selectedWidget) {
      fetchTestimonials(selectedWidget.id);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this testimonial?')) return;
    await fetch(`/api/testimonials?id=${id}`, { method: 'DELETE' });
    if (selectedWidget) {
      fetchTestimonials(selectedWidget.id);
    }
  };

  const pendingCount = testimonials.filter(t => !t.approved).length;
  const approvedCount = testimonials.filter(t => t.approved).length;

  return (
    <div className="min-h-screen">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">TestimonialWidget</h1>
            <button
              onClick={() => setShowNewWidget(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              + New Widget
            </button>
          </div>
        </div>
      </header>

      {showNewWidget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Create New Widget</h2>
            <input
              type="text"
              placeholder="Widget name (e.g., My Product)"
              value={widgetName}
              onChange={(e) => setWidgetName(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg mb-4"
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={createWidget}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
              >
                Create
              </button>
              <button
                onClick={() => setShowNewWidget(false)}
                className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex gap-6">
          <aside className="w-64 flex-shrink-0">
            <h2 className="text-sm font-medium text-gray-500 uppercase mb-2">Widgets</h2>
            <div className="space-y-1">
              {widgets.map((widget) => (
                <button
                  key={widget.id}
                  onClick={() => setSelectedWidget(widget)}
                  className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                    selectedWidget?.id === widget.id
                      ? 'bg-blue-50 text-blue-700'
                      : 'hover:bg-gray-100'
                  }`}
                >
                  {widget.name}
                </button>
              ))}
              {widgets.length === 0 && (
                <p className="text-gray-400 text-sm px-4">No widgets yet</p>
              )}
            </div>
          </aside>

          <div className="flex-1">
            {selectedWidget ? (
              <>
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">{selectedWidget.name}</h2>
                  <div className="flex gap-4 mt-2 text-sm text-gray-500">
                    <span>{approvedCount} approved</span>
                    <span>{pendingCount} pending</span>
                  </div>
                </div>

                <div className="flex gap-2 mb-4 border-b">
                  {(['testimonials', 'preview', 'embed'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-2 capitalize ${
                        activeTab === tab
                          ? 'border-b-2 border-blue-600 text-blue-600'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {activeTab === 'testimonials' && (
                  <div className="space-y-4">
                    {testimonials.length === 0 ? (
                      <div className="text-center py-12 bg-white rounded-lg border">
                        <p className="text-gray-400 mb-2">No testimonials yet</p>
                        <p className="text-sm text-gray-500">
                          Share the collection link to start gathering testimonials
                        </p>
                      </div>
                    ) : (
                      testimonials.map((testimonial) => (
                        <div key={testimonial.id} className="relative">
                          <TestimonialCard testimonial={testimonial} showStatus />
                          <div className="absolute top-6 right-6 flex gap-2">
                            {!testimonial.approved && (
                              <button
                                onClick={() => handleApprove(testimonial.id)}
                                className="px-3 py-1 bg-green-100 hover:bg-green-200 text-green-700 text-sm rounded transition-colors"
                              >
                                Approve
                              </button>
                            )}
                            {testimonial.approved && (
                              <button
                                onClick={() => handleReject(testimonial.id)}
                                className="px-3 py-1 bg-yellow-100 hover:bg-yellow-200 text-yellow-700 text-sm rounded transition-colors"
                              >
                                Unapprove
                              </button>
                            )}
                            <button
                              onClick={() => handleDelete(testimonial.id)}
                              className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 text-sm rounded transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {activeTab === 'preview' && (
                  <WidgetPreview
                    testimonials={testimonials}
                    widgetName={selectedWidget.name}
                  />
                )}

                {activeTab === 'embed' && <EmbedCode widget={selectedWidget} />}
              </>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg border">
                <p className="text-gray-400 mb-4">Select a widget or create a new one</p>
                <button
                  onClick={() => setShowNewWidget(true)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                >
                  Create Widget
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
