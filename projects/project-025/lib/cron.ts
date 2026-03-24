import cronParser from 'cron-parser'
import cronstrue from 'cronstrue'

export interface CronParts {
  minute: string
  hour: string
  dayOfMonth: string
  month: string
  dayOfWeek: string
}

export function parseCron(expression: string): CronParts | null {
  const parts = expression.trim().split(/\s+/)
  if (parts.length !== 5) return null
  
  return {
    minute: parts[0],
    hour: parts[1],
    dayOfMonth: parts[2],
    month: parts[3],
    dayOfWeek: parts[4],
  }
}

export function buildCron(parts: CronParts): string {
  return `${parts.minute} ${parts.hour} ${parts.dayOfMonth} ${parts.month} ${parts.dayOfWeek}`
}

export function explainCron(expression: string): string {
  try {
    return cronstrue.toString(expression)
  } catch {
    return 'Invalid cron expression'
  }
}

export function getNextRuns(expression: string, count: number = 5): Date[] | null {
  try {
    const interval = cronParser.parseExpression(expression)
    const runs: Date[] = []
    for (let i = 0; i < count; i++) {
      runs.push(interval.next().toDate())
    }
    return runs
  } catch {
    return null
  }
}

export function validateCron(expression: string): boolean {
  try {
    cronParser.parseExpression(expression)
    return true
  } catch {
    return false
  }
}

export const PRESETS = [
  { name: 'Every minute', expression: '* * * * *' },
  { name: 'Every hour', expression: '0 * * * *' },
  { name: 'Every day at midnight', expression: '0 0 * * *' },
  { name: 'Every day at noon', expression: '0 12 * * *' },
  { name: 'Every Monday at 9 AM', expression: '0 9 * * 1' },
  { name: 'Every weekday at 9 AM', expression: '0 9 * * 1-5' },
  { name: 'Every Sunday at midnight', expression: '0 0 * * 0' },
  { name: 'First day of month at midnight', expression: '0 0 1 * *' },
  { name: 'Every 15 minutes', expression: '*/15 * * * *' },
  { name: 'Every 30 minutes', expression: '*/30 * * * *' },
  { name: 'Every 6 hours', expression: '0 */6 * * *' },
  { name: 'Every quarter (Jan, Apr, Jul, Oct)', expression: '0 0 1 1,4,7,10 *' },
] as const

export const MONTHS = [
  { value: '*', label: 'Every month' },
  { value: '1', label: 'January' },
  { value: '2', label: 'February' },
  { value: '3', label: 'March' },
  { value: '4', label: 'April' },
  { value: '5', label: 'May' },
  { value: '6', label: 'June' },
  { value: '7', label: 'July' },
  { value: '8', label: 'August' },
  { value: '9', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
]

export const DAYS_OF_WEEK = [
  { value: '*', label: 'Every day' },
  { value: '0', label: 'Sunday' },
  { value: '1', label: 'Monday' },
  { value: '2', label: 'Tuesday' },
  { value: '3', label: 'Wednesday' },
  { value: '4', label: 'Thursday' },
  { value: '5', label: 'Friday' },
  { value: '6', label: 'Saturday' },
]

export function formatDateTime(date: Date): string {
  return date.toLocaleString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}
