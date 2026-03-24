'use client';

import { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import { timezones } from '@/lib/timezones';

interface AddMemberFormProps {
  onSubmit: (data: {
    name: string;
    email?: string;
    timezone: string;
    workingHoursStart: string;
    workingHoursEnd: string;
    avatarUrl?: string;
  }) => Promise<void>;
  onCancel?: () => void;
  initialData?: {
    name?: string;
    email?: string;
    timezone?: string;
    workingHoursStart?: string;
    workingHoursEnd?: string;
    avatarUrl?: string;
  };
  submitLabel?: string;
}

export default function AddMemberForm({ onSubmit, onCancel, initialData, submitLabel = 'Add Member' }: AddMemberFormProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [timezone, setTimezone] = useState(initialData?.timezone || 'UTC');
  const [workingHoursStart, setWorkingHoursStart] = useState(initialData?.workingHoursStart || '09:00');
  const [workingHoursEnd, setWorkingHoursEnd] = useState(initialData?.workingHoursEnd || '17:00');
  const [avatarUrl, setAvatarUrl] = useState(initialData?.avatarUrl || '');
  const [loading, setLoading] = useState(false);
  const [tzSearch, setTzSearch] = useState('');
  const [tzDropdownOpen, setTzDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredTimezones = timezones.filter(tz =>
    tz.label.toLowerCase().includes(tzSearch.toLowerCase()) ||
    tz.value.toLowerCase().includes(tzSearch.toLowerCase())
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setTzDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    setLoading(true);
    try {
      await onSubmit({
        name: name.trim(),
        email: email.trim() || undefined,
        timezone,
        workingHoursStart,
        workingHoursEnd,
        avatarUrl: avatarUrl.trim() || undefined,
      });
      
      if (!initialData) {
        setName('');
        setEmail('');
        setTimezone('UTC');
        setWorkingHoursStart('09:00');
        setWorkingHoursEnd('17:00');
        setAvatarUrl('');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">Name *</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="John Doe"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="john@example.com"
        />
      </div>

      <div ref={dropdownRef}>
        <label className="block text-sm font-medium text-slate-300 mb-1">Timezone *</label>
        <div className="relative">
          <div
            onClick={() => setTzDropdownOpen(!tzDropdownOpen)}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg cursor-pointer flex items-center justify-between text-white"
          >
            <span className="truncate">{timezones.find(t => t.value === timezone)?.label || timezone}</span>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </div>
          {tzDropdownOpen && (
            <div className="absolute z-10 w-full mt-1 bg-slate-700 border border-slate-600 rounded-lg shadow-lg max-h-60 overflow-hidden">
              <div className="p-2 border-b border-slate-600">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={tzSearch}
                    onChange={(e) => setTzSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 bg-slate-800 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="Search timezone..."
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </div>
              <div className="overflow-y-auto max-h-40">
                {filteredTimezones.map((tz) => (
                  <div
                    key={tz.value}
                    onClick={() => {
                      setTimezone(tz.value);
                      setTzDropdownOpen(false);
                      setTzSearch('');
                    }}
                    className={`px-3 py-2 cursor-pointer text-white ${timezone === tz.value ? 'bg-blue-600' : 'hover:bg-slate-600'}`}
                  >
                    {tz.label}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Work Start *</label>
          <input
            type="time"
            value={workingHoursStart}
            onChange={(e) => setWorkingHoursStart(e.target.value)}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Work End *</label>
          <input
            type="time"
            value={workingHoursEnd}
            onChange={(e) => setWorkingHoursEnd(e.target.value)}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">Avatar URL</label>
        <input
          type="url"
          value={avatarUrl}
          onChange={(e) => setAvatarUrl(e.target.value)}
          className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="https://example.com/avatar.jpg"
        />
      </div>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          disabled={loading || !name.trim()}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-500 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
