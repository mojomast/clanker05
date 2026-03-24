'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import {
  COMMON_TIMEZONES,
  getCurrentTime,
  formatTimeInTimezone,
  formatDateInTimezone,
  getTimeDifference,
  getTimezoneAbbr,
  isDaytime,
  getTimeOfDay
} from '@/lib/timezones'

interface ClockData {
  timezone: string
  time: string
  date: string
  diff: string
  abbr: string
  isDaytime: boolean
  timeOfDay: string
}

export default function WorldClock() {
  const [selectedTimezones, setSelectedTimezones] = useState<string[]>([
    'America/New_York',
    'Europe/London',
    'Asia/Tokyo'
  ])
  const [newTimezone, setNewTimezone] = useState('')
  const [clocks, setClocks] = useState<ClockData[]>([])
  const [use24Hour, setUse24Hour] = useState(true)

  useEffect(() => {
    const updateClocks = () => {
      const now = new Date()
      const updatedClocks = selectedTimezones.map(tz => {
        const time = getCurrentTime(tz)
        return {
          timezone: tz,
          time: formatTimeInTimezone(now, tz, use24Hour ? 'HH:mm:ss' : 'hh:mm:ss a'),
          date: formatDateInTimezone(now, tz),
          diff: getTimeDifference(tz),
          abbr: getTimezoneAbbr(tz),
          isDaytime: isDaytime(time),
          timeOfDay: getTimeOfDay(time)
        }
      })
      setClocks(updatedClocks)
    }

    updateClocks()
    const interval = setInterval(updateClocks, 1000)
    return () => clearInterval(interval)
  }, [selectedTimezones, use24Hour])

  const addTimezone = () => {
    if (newTimezone && !selectedTimezones.includes(newTimezone)) {
      setSelectedTimezones([...selectedTimezones, newTimezone])
      setNewTimezone('')
    }
  }

  const removeTimezone = (tz: string) => {
    setSelectedTimezones(selectedTimezones.filter(t => t !== tz))
  }

  const getTimeOfDayIcon = (timeOfDay: string, isDaytime: boolean) => {
    if (isDaytime) {
      return (
        <svg className="w-6 h-6 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
        </svg>
      )
    }
    return (
      <svg className="w-6 h-6 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
        <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
      </svg>
    )
  }

  const getTimeOfDayColor = (timeOfDay: string) => {
    switch (timeOfDay) {
      case 'morning': return 'from-orange-200 to-yellow-100 dark:from-orange-900 dark:to-yellow-900'
      case 'afternoon': return 'from-blue-200 to-sky-100 dark:from-blue-900 dark:to-sky-900'
      case 'evening': return 'from-purple-200 to-pink-100 dark:from-purple-900 dark:to-pink-900'
      case 'night': return 'from-indigo-200 to-slate-100 dark:from-indigo-900 dark:to-slate-900'
      default: return 'from-gray-200 to-gray-100 dark:from-gray-800 dark:to-gray-900'
    }
  }

  return (
    <div className="timezone-card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">World Clock</h2>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={use24Hour}
            onChange={(e) => setUse24Hour(e.target.checked)}
            className="rounded"
          />
          24-hour format
        </label>
      </div>

      <div className="flex gap-2 mb-4">
        <select
          className="timezone-select flex-1"
          value={newTimezone}
          onChange={(e) => setNewTimezone(e.target.value)}
        >
          <option value="">Add a timezone...</option>
          {COMMON_TIMEZONES.filter(tz => !selectedTimezones.includes(tz.value)).map(tz => (
            <option key={tz.value} value={tz.value}>
              {tz.label}
            </option>
          ))}
        </select>
        <button onClick={addTimezone} className="btn btn-primary">
          Add
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {clocks.map((clock) => (
          <div
            key={clock.timezone}
            className={`bg-gradient-to-br ${getTimeOfDayColor(clock.timeOfDay)} rounded-lg p-4 relative overflow-hidden`}
          >
            <button
              onClick={() => removeTimezone(clock.timezone)}
              className="absolute top-2 right-2 text-gray-500 hover:text-red-500 transition-colors"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
            
            <div className="flex items-center gap-2 mb-2">
              {getTimeOfDayIcon(clock.timeOfDay, clock.isDaytime)}
              <span className="font-medium text-gray-800 dark:text-gray-200">
                {clock.abbr}
              </span>
              <span className="text-xs text-gray-500">{clock.diff}</span>
            </div>
            
            <p className="text-3xl font-mono font-bold text-gray-900 dark:text-white">
              {clock.time}
            </p>
            
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
              {clock.date}
            </p>
            
            <p className="text-xs text-gray-500 mt-2 capitalize">
              {clock.timeOfDay}
            </p>
          </div>
        ))}
      </div>

      {selectedTimezones.length === 0 && (
        <p className="text-center text-gray-500 py-8">
          Add timezones to see world clocks
        </p>
      )}
    </div>
  )
}
