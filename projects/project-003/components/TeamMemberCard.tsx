'use client';

import { useState, useEffect } from 'react';
import {
  formatTimeInTimezone,
  getTimezoneLabel,
  isWorkingHours,
  formatWorkingHours,
  getHourInTimezone,
  getMinuteInTimezone,
} from '@/lib/timezones';
import type { TeamMember } from './TimezoneWheel';

interface TeamMemberCardProps {
  member: TeamMember;
  onClick?: () => void;
}

export default function TeamMemberCard({ member, onClick }: TeamMemberCardProps) {
  const [, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const working = isWorkingHours(
    member.timezone,
    member.workingHoursStart,
    member.workingHoursEnd
  );

  const localTime = formatTimeInTimezone(member.timezone);
  const timezoneLabel = getTimezoneLabel(member.timezone);
  const hoursLabel = formatWorkingHours(member.workingHoursStart, member.workingHoursEnd);
  const hour = getHourInTimezone(member.timezone);
  const minute = getMinuteInTimezone(member.timezone);

  const progress = ((hour * 60 + minute) / (24 * 60)) * 100;

  return (
    <div
      onClick={onClick}
      className="bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-slate-500 transition-colors cursor-pointer"
    >
      <div className="flex items-start gap-3">
        <div className="relative">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-lg font-bold text-white">
            {member.avatar || member.name.charAt(0)}
          </div>
          <div
            className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-slate-800 ${
              working ? 'bg-green-500' : 'bg-slate-500'
            }`}
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-white truncate">{member.name}</h3>
            <span
              className={`text-xs px-2 py-0.5 rounded ${
                working
                  ? 'bg-green-500/20 text-green-400'
                  : 'bg-slate-600/50 text-slate-400'
              }`}
            >
              {working ? 'Online' : 'Offline'}
            </span>
          </div>

          <p className="text-sm text-slate-400 truncate">{member.role}</p>

          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl font-mono text-white">
              {String(hour).padStart(2, '0')}
            </span>
            <span className="text-2xl font-mono text-slate-500">:</span>
            <span className="text-2xl font-mono text-white">
              {String(minute).padStart(2, '0')}
            </span>
          </div>

          <p className="text-xs text-slate-500 mt-1">{timezoneLabel}</p>
        </div>
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
          <span>Working hours</span>
          <span>{hoursLabel}</span>
        </div>
        <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-1000"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
