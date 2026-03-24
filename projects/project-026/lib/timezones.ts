import { format, toZonedTime, fromZonedTime } from 'date-fns-tz'
import { addHours, setHours, setMinutes, format as formatDate } from 'date-fns'

export const COMMON_TIMEZONES = [
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)', abbr: 'UTC' },
  { value: 'America/New_York', label: 'New York (EST/EDT)', abbr: 'ET' },
  { value: 'America/Chicago', label: 'Chicago (CST/CDT)', abbr: 'CT' },
  { value: 'America/Denver', label: 'Denver (MST/MDT)', abbr: 'MT' },
  { value: 'America/Los_Angeles', label: 'Los Angeles (PST/PDT)', abbr: 'PT' },
  { value: 'America/Anchorage', label: 'Anchorage (AKST/AKDT)', abbr: 'AKT' },
  { value: 'Pacific/Honolulu', label: 'Honolulu (HST)', abbr: 'HST' },
  { value: 'Europe/London', label: 'London (GMT/BST)', abbr: 'GMT' },
  { value: 'Europe/Paris', label: 'Paris (CET/CEST)', abbr: 'CET' },
  { value: 'Europe/Berlin', label: 'Berlin (CET/CEST)', abbr: 'CET' },
  { value: 'Europe/Moscow', label: 'Moscow (MSK)', abbr: 'MSK' },
  { value: 'Asia/Dubai', label: 'Dubai (GST)', abbr: 'GST' },
  { value: 'Asia/Kolkata', label: 'Mumbai/India (IST)', abbr: 'IST' },
  { value: 'Asia/Bangkok', label: 'Bangkok (ICT)', abbr: 'ICT' },
  { value: 'Asia/Singapore', label: 'Singapore (SGT)', abbr: 'SGT' },
  { value: 'Asia/Hong_Kong', label: 'Hong Kong (HKT)', abbr: 'HKT' },
  { value: 'Asia/Shanghai', label: 'Shanghai (CST)', abbr: 'CST' },
  { value: 'Asia/Tokyo', label: 'Tokyo (JST)', abbr: 'JST' },
  { value: 'Asia/Seoul', label: 'Seoul (KST)', abbr: 'KST' },
  { value: 'Australia/Sydney', label: 'Sydney (AEST/AEDT)', abbr: 'AET' },
  { value: 'Australia/Perth', label: 'Perth (AWST)', abbr: 'AWT' },
  { value: 'Pacific/Auckland', label: 'Auckland (NZST/NZDT)', abbr: 'NZT' },
]

export function getCurrentTime(timezone: string): Date {
  return toZonedTime(new Date(), timezone)
}

export function formatTimeInTimezone(date: Date, timezone: string, formatStr: string = 'HH:mm:ss'): string {
  const zonedDate = toZonedTime(date, timezone)
  return format(zonedDate, formatStr, { timeZone: timezone })
}

export function formatDateInTimezone(date: Date, timezone: string): string {
  const zonedDate = toZonedTime(date, timezone)
  return format(zonedDate, 'EEEE, MMMM d, yyyy', { timeZone: timezone })
}

export function convertTime(
  time: string,
  fromTimezone: string,
  toTimezone: string,
  referenceDate: Date = new Date()
): Date {
  const [hours, minutes] = time.split(':').map(Number)
  const zonedDate = setMinutes(setHours(referenceDate, hours), minutes)
  const utcDate = fromZonedTime(zonedDate, fromTimezone)
  return toZonedTime(utcDate, toTimezone)
}

export function getTimeDifference(timezone: string): string {
  const now = new Date()
  const zonedDate = toZonedTime(now, timezone)
  const offsetStr = format(zonedDate, 'xxx', { timeZone: timezone })
  return `UTC${offsetStr}`
}

export function isDaytime(date: Date): boolean {
  const hour = date.getHours()
  return hour >= 6 && hour < 18
}

export function getTimeOfDay(date: Date): 'night' | 'morning' | 'afternoon' | 'evening' {
  const hour = date.getHours()
  if (hour >= 0 && hour < 6) return 'night'
  if (hour >= 6 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 18) return 'afternoon'
  return 'evening'
}

export function getTimezoneAbbr(timezone: string): string {
  const tz = COMMON_TIMEZONES.find(t => t.value === timezone)
  return tz?.abbr || timezone.split('/').pop() || timezone
}

export function findMeetingOverlap(
  timezones: string[],
  startHour: number = 9,
  endHour: number = 17,
  durationHours: number = 1
): { start: Date; end: Date; localTimes: { timezone: string; time: string }[] }[] {
  const overlaps: { start: Date; end: Date; localTimes: { timezone: string; time: string }[] }[] = []
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  
  for (let day = 0; day < 7; day++) {
    const checkDate = addHours(today, day * 24)
    
    for (let hour = startHour; hour <= endHour - durationHours; hour++) {
      const candidateStart = setMinutes(setHours(checkDate, hour), 0)
      const candidateEnd = addHours(candidateStart, durationHours)
      
      let allWithinBounds = true
      const localTimes: { timezone: string; time: string }[] = []
      
      for (const tz of timezones) {
        const localStart = toZonedTime(candidateStart, tz)
        const localEnd = toZonedTime(candidateEnd, tz)
        const localStartHour = localStart.getHours()
        const localEndHour = localEnd.getHours()
        
        if (localStartHour < startHour || localEndHour > endHour + durationHours) {
          allWithinBounds = false
          break
        }
        
        localTimes.push({
          timezone: tz,
          time: `${formatDate(localStart, 'HH:mm')} - ${formatDate(localEnd, 'HH:mm')}`
        })
      }
      
      if (allWithinBounds && timezones.length > 0) {
        overlaps.push({
          start: candidateStart,
          end: candidateEnd,
          localTimes
        })
      }
    }
  }
  
  return overlaps.slice(0, 10)
}

export function compareTimezones(
  timezones: string[],
  referenceTime: Date = new Date()
): { timezone: string; time: Date; formatted: string; date: string; diff: string; isDaytime: boolean }[] {
  return timezones.map(tz => {
    const time = getCurrentTime(tz)
    return {
      timezone: tz,
      time,
      formatted: formatTimeInTimezone(referenceTime, tz, 'HH:mm:ss'),
      date: formatDateInTimezone(referenceTime, tz),
      diff: getTimeDifference(tz),
      isDaytime: isDaytime(time)
    }
  })
}

export const FAVORITES_KEY = 'timezone-favorites'

export function getFavorites(): { from: string; to: string; label: string }[] {
  if (typeof window === 'undefined') return []
  const stored = localStorage.getItem(FAVORITES_KEY)
  return stored ? JSON.parse(stored) : []
}

export function saveFavorites(favorites: { from: string; to: string; label: string }[]): void {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
}
