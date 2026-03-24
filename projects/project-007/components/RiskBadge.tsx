'use client'

import type { RiskLevel } from '@/lib/classify'

interface RiskBadgeProps {
  level: RiskLevel
  size?: 'sm' | 'md' | 'lg'
}

const riskColors: Record<RiskLevel, { bg: string; text: string }> = {
  low: { bg: 'rgba(34, 197, 94, 0.2)', text: '#22c55e' },
  medium: { bg: 'rgba(234, 179, 8, 0.2)', text: '#eab308' },
  high: { bg: 'rgba(249, 115, 22, 0.2)', text: '#f97316' },
  critical: { bg: 'rgba(239, 68, 68, 0.2)', text: '#ef4444' }
}

const riskLabels: Record<RiskLevel, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical'
}

export default function RiskBadge({ level, size = 'md' }: RiskBadgeProps) {
  const colors = riskColors[level]
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base'
  }

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${sizeClasses[size]}`}
      style={{ backgroundColor: colors.bg, color: colors.text }}
    >
      {riskLabels[level]}
    </span>
  )
}
