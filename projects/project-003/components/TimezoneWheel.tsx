'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  getTimezoneOffset,
  getHourInTimezone,
  getMinuteInTimezone,
  isWorkingHours,
} from '@/lib/timezones';

export interface TeamMember {
  id: string;
  name: string;
  avatar: string;
  timezone: string;
  role: string;
  workingHoursStart: number;
  workingHoursEnd: number;
}

interface TimezoneWheelProps {
  members: TeamMember[];
  onMemberClick?: (member: TeamMember) => void;
}

export default function TimezoneWheel({ members, onMemberClick }: TimezoneWheelProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [hoveredMember, setHoveredMember] = useState<TeamMember | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const getAngleForTime = useCallback((hour: number, minute: number): number => {
    return ((hour + minute / 60) / 24) * 360 - 90;
  }, []);

  const getPositionForMember = useCallback((member: TeamMember) => {
    const hour = getHourInTimezone(member.timezone);
    const minute = getMinuteInTimezone(member.timezone);
    const angle = getAngleForTime(hour, minute);
    const radius = 140;
    const radian = (angle * Math.PI) / 180;
    return {
      x: Math.cos(radian) * radius,
      y: Math.sin(radian) * radius,
      hour,
      minute,
    };
  }, [getAngleForTime]);

  const utcHour = currentTime.getUTCHours();
  const utcMinute = currentTime.getUTCMinutes();
  const utcAngle = getAngleForTime(utcHour, utcMinute);

  const handleMouseEnter = (member: TeamMember, e: React.MouseEvent) => {
    setHoveredMember(member);
    setTooltipPos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    setTooltipPos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseLeave = () => {
    setHoveredMember(null);
  };

  const hourMarkers = Array.from({ length: 24 }, (_, i) => {
    const angle = getAngleForTime(i, 0);
    const innerRadius = 160;
    const outerRadius = 175;
    const radian = (angle * Math.PI) / 180;
    return {
      hour: i,
      x1: Math.cos(radian) * innerRadius,
      y1: Math.sin(radian) * innerRadius,
      x2: Math.cos(radian) * outerRadius,
      y2: Math.sin(radian) * outerRadius,
      labelX: Math.cos(radian) * 190,
      labelY: Math.sin(radian) * 190,
    };
  });

  return (
    <div className="relative">
      <svg viewBox="-220 -220 440 440" className="w-[500px] h-[500px]">
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="clockGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>

        <circle cx="0" cy="0" r="200" fill="url(#clockGradient)" stroke="#334155" strokeWidth="2" />

        {hourMarkers.map(({ hour, x1, y1, x2, y2, labelX, labelY }) => (
          <g key={hour}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={hour % 6 === 0 ? '#64748b' : '#334155'}
              strokeWidth={hour % 6 === 0 ? 2 : 1}
            />
            <text
              x={labelX}
              y={labelY}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={hour % 6 === 0 ? '#e2e8f0' : '#64748b'}
              fontSize={hour % 6 === 0 ? '14' : '10'}
              fontWeight={hour % 6 === 0 ? 'bold' : 'normal'}
            >
              {hour.toString().padStart(2, '0')}
            </text>
          </g>
        ))}

        <circle cx="0" cy="0" r="150" fill="none" stroke="#1e3a5f" strokeWidth="1" strokeDasharray="4,4" />
        <circle cx="0" cy="0" r="120" fill="none" stroke="#1e3a5f" strokeWidth="1" strokeDasharray="4,4" />

        {members.map((member) => {
          const pos = getPositionForMember(member);
          const working = isWorkingHours(
            member.timezone,
            member.workingHoursStart,
            member.workingHoursEnd
          );

          return (
            <g
              key={member.id}
              className="cursor-pointer"
              onMouseEnter={(e) => handleMouseEnter(member, e)}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              onClick={() => onMemberClick?.(member)}
            >
              <circle
                cx={pos.x}
                cy={pos.y}
                r={hoveredMember?.id === member.id ? 16 : 12}
                fill={working ? '#22c55e' : '#64748b'}
                stroke={hoveredMember?.id === member.id ? '#fff' : 'transparent'}
                strokeWidth={2}
                filter={working ? 'url(#glow)' : undefined}
                className="transition-all duration-200"
              />
              <text
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#fff"
                fontSize="10"
                fontWeight="bold"
                style={{ pointerEvents: 'none' }}
              >
                {member.name.charAt(0)}
              </text>
            </g>
          );
        })}

        <g transform={`rotate(${utcAngle})`}>
          <line x1="0" y1="0" x2="100" y2="0" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
          <circle cx="0" cy="0" r="8" fill="#ef4444" />
        </g>
        <circle cx="0" cy="0" r="4" fill="#fff" />
      </svg>

      {hoveredMember && (
        <div
          className="fixed z-50 bg-slate-800 border border-slate-600 rounded-lg p-3 shadow-xl pointer-events-none"
          style={{
            left: tooltipPos.x + 15,
            top: tooltipPos.y + 15,
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <div
              className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center text-sm font-bold"
            >
              {hoveredMember.name.charAt(0)}
            </div>
            <div>
              <div className="font-semibold text-white">{hoveredMember.name}</div>
              <div className="text-xs text-slate-400">{hoveredMember.role}</div>
            </div>
          </div>
          <div className="text-sm">
            <div className="text-slate-300">
              Local time:{' '}
              <span className="text-white font-mono">
                {String(getHourInTimezone(hoveredMember.timezone)).padStart(2, '0')}:
                {String(getMinuteInTimezone(hoveredMember.timezone)).padStart(2, '0')}
              </span>
            </div>
            <div className="text-slate-300">
              Status:{' '}
              <span
                className={
                  isWorkingHours(
                    hoveredMember.timezone,
                    hoveredMember.workingHoursStart,
                    hoveredMember.workingHoursEnd
                  )
                    ? 'text-green-400'
                    : 'text-slate-400'
                }
              >
                {isWorkingHours(
                  hoveredMember.timezone,
                  hoveredMember.workingHoursStart,
                  hoveredMember.workingHoursEnd
                )
                  ? 'Working'
                  : 'Offline'}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center">
        <div className="text-2xl font-mono text-white">
          {String(utcHour).padStart(2, '0')}:{String(utcMinute).padStart(2, '0')}
        </div>
        <div className="text-sm text-slate-400">UTC</div>
      </div>
    </div>
  );
}
