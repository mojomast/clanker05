'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import {
  COMMON_TIMEZONES,
  findMeetingOverlap,
  getTimezoneAbbr,
  getTimeDifference,
  getFavorites,
  saveFavorites
} from '@/lib/timezones'

interface MeetingSlot {
  start: Date
  end: Date
  localTimes: { timezone: string; time: string }[]
}

export default function MeetingPlanner() {
  const [selectedTimezones, setSelectedTimezones] = useState<string[]>([
    'America/New_York',
    'Europe/London'
  ])
  const [newTimezone, setNewTimezone] = useState('')
  const [startHour, setStartHour] = useState(9)
  const [endHour, setEndHour] = useState(17)
  const [duration, setDuration] = useState(1)
  const [meetingSlots, setMeetingSlots] = useState<MeetingSlot[]>([])
  const [savedGroups, setSavedGroups] = useState<string[][]>([])

  useEffect(() => {
    const stored = localStorage.getItem('meeting-groups')
    if (stored) setSavedGroups(JSON.parse(stored))
  }, [])

  useEffect(() => {
    if (selectedTimezones.length >= 2) {
      const slots = findMeetingOverlap(selectedTimezones, startHour, endHour, duration)
      setMeetingSlots(slots)
    } else {
      setMeetingSlots([])
    }
  }, [selectedTimezones, startHour, endHour, duration])

  const addTimezone = () => {
    if (newTimezone && !selectedTimezones.includes(newTimezone)) {
      setSelectedTimezones([...selectedTimezones, newTimezone])
      setNewTimezone('')
    }
  }

  const removeTimezone = (tz: string) => {
    setSelectedTimezones(selectedTimezones.filter(t => t !== tz))
  }

  const saveGroup = () => {
    if (selectedTimezones.length >= 2) {
      const updated = [...savedGroups, [...selectedTimezones]]
      setSavedGroups(updated)
      localStorage.setItem('meeting-groups', JSON.stringify(updated))
    }
  }

  const loadGroup = (group: string[]) => {
    setSelectedTimezones(group)
  }

  const deleteGroup = (index: number) => {
    const updated = savedGroups.filter((_, i) => i !== index)
    setSavedGroups(updated)
    localStorage.setItem('meeting-groups', JSON.stringify(updated))
  }

  const formatSlotDate = (date: Date) => {
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    if (date.toDateString() === today.toDateString()) return 'Today'
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow'
    return format(date, 'EEE, MMM d')
  }

  const groupSlotsByDate = (slots: MeetingSlot[]) => {
    const groups: { [key: string]: MeetingSlot[] } = {}
    slots.forEach(slot => {
      const dateKey = format(slot.start, 'yyyy-MM-dd')
      if (!groups[dateKey]) groups[dateKey] = []
      groups[dateKey].push(slot)
    })
    return groups
  }

  const groupedSlots = groupSlotsByDate(meetingSlots)

  return (
    <div className="timezone-card">
      <h2 className="text-xl font-bold mb-4">Meeting Planner</h2>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Find meeting times that work for everyone
      </p>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Add Participant Timezone</label>
          <div className="flex gap-2">
            <select
              className="timezone-select flex-1"
              value={newTimezone}
              onChange={(e) => setNewTimezone(e.target.value)}
            >
              <option value="">Select timezone...</option>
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
        </div>

        <div className="flex flex-wrap gap-2">
          {selectedTimezones.map(tz => (
            <div
              key={tz}
              className="flex items-center gap-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm"
            >
              <span>{getTimezoneAbbr(tz)}</span>
              <button onClick={() => removeTimezone(tz)} className="hover:text-red-500">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Work Hours Start</label>
            <select
              className="timezone-select"
              value={startHour}
              onChange={(e) => setStartHour(Number(e.target.value))}
            >
              {Array.from({ length: 12 }, (_, i) => i + 6).map(h => (
                <option key={h} value={h}>{h}:00</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Work Hours End</label>
            <select
              className="timezone-select"
              value={endHour}
              onChange={(e) => setEndHour(Number(e.target.value))}
            >
              {Array.from({ length: 12 }, (_, i) => i + 12).map(h => (
                <option key={h} value={h}>{h}:00</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Duration (hours)</label>
            <select
              className="timezone-select"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
            >
              {[0.5, 1, 1.5, 2, 3, 4].map(d => (
                <option key={d} value={d}>{d}h</option>
              ))}
            </select>
          </div>
        </div>

        <button onClick={saveGroup} className="btn btn-secondary w-full">
          Save This Group
        </button>

        {savedGroups.length > 0 && (
          <div>
            <h3 className="font-medium mb-2">Saved Groups</h3>
            <div className="space-y-2">
              {savedGroups.map((group, index) => (
                <div key={index} className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 p-2 rounded">
                  <button
                    onClick={() => loadGroup(group)}
                    className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {group.map(tz => getTimezoneAbbr(tz)).join(' + ')}
                  </button>
                  <button
                    onClick={() => deleteGroup(index)}
                    className="text-red-500 hover:text-red-700 text-sm"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedTimezones.length >= 2 ? (
          <div className="mt-6">
            <h3 className="font-medium mb-3">Available Meeting Times</h3>
            {Object.entries(groupedSlots).length > 0 ? (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {Object.entries(groupedSlots).map(([dateKey, slots]) => (
                  <div key={dateKey}>
                    <h4 className="font-medium text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {formatSlotDate(slots[0].start)}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {slots.map((slot, idx) => (
                        <div
                          key={idx}
                          className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg p-3"
                        >
                          <p className="font-medium text-green-800 dark:text-green-200 mb-2">
                            {format(slot.start, 'HH:mm')} - {format(slot.end, 'HH:mm')}
                          </p>
                          <div className="space-y-1 text-xs">
                            {slot.localTimes.map((lt, i) => (
                              <div key={i} className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-400">
                                  {getTimezoneAbbr(lt.timezone)}:
                                </span>
                                <span className="font-medium">{lt.time}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-4">
                No overlapping times found in the next 7 days
              </p>
            )}
          </div>
        ) : (
          <p className="text-center text-gray-500 py-4">
            Add at least 2 timezones to find meeting times
          </p>
        )}
      </div>
    </div>
  )
}
