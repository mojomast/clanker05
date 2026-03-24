'use client'

import { useState, useEffect, useCallback } from 'react'
import { format } from 'date-fns'
import {
  COMMON_TIMEZONES,
  convertTime,
  formatTimeInTimezone,
  getTimeDifference,
  getTimezoneAbbr,
  getFavorites,
  saveFavorites
} from '@/lib/timezones'

export default function TimezoneConverter() {
  const [fromTimezone, setFromTimezone] = useState('America/New_York')
  const [toTimezone, setToTimezone] = useState('Europe/London')
  const [inputTime, setInputTime] = useState(format(new Date(), 'HH:mm'))
  const [convertedTime, setConvertedTime] = useState<string>('')
  const [favorites, setFavorites] = useState<{ from: string; to: string; label: string }[]>([])

  useEffect(() => {
    setFavorites(getFavorites())
  }, [])

  const performConversion = useCallback(() => {
    const result = convertTime(inputTime, fromTimezone, toTimezone)
    setConvertedTime(format(result, 'HH:mm'))
  }, [inputTime, fromTimezone, toTimezone])

  useEffect(() => {
    performConversion()
  }, [performConversion])

  const swapTimezones = () => {
    const temp = fromTimezone
    setFromTimezone(toTimezone)
    setToTimezone(temp)
    setInputTime(convertedTime)
  }

  const addToFavorites = () => {
    const label = `${getTimezoneAbbr(fromTimezone)} → ${getTimezoneAbbr(toTimezone)}`
    const newFavorite = { from: fromTimezone, to: toTimezone, label }
    const updated = [...favorites, newFavorite]
    setFavorites(updated)
    saveFavorites(updated)
  }

  const removeFromFavorites = (index: number) => {
    const updated = favorites.filter((_, i) => i !== index)
    setFavorites(updated)
    saveFavorites(updated)
  }

  const loadFavorite = (favorite: { from: string; to: string }) => {
    setFromTimezone(favorite.from)
    setToTimezone(favorite.to)
  }

  return (
    <div className="timezone-card">
      <h2 className="text-xl font-bold mb-4">Timezone Converter</h2>
      
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">From Timezone</label>
            <select
              className="timezone-select"
              value={fromTimezone}
              onChange={(e) => setFromTimezone(e.target.value)}
            >
              {COMMON_TIMEZONES.map(tz => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">To Timezone</label>
            <select
              className="timezone-select"
              value={toTimezone}
              onChange={(e) => setToTimezone(e.target.value)}
            >
              {COMMON_TIMEZONES.map(tz => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Time</label>
            <input
              type="time"
              className="input"
              value={inputTime}
              onChange={(e) => setInputTime(e.target.value)}
            />
          </div>
          
          <button onClick={swapTimezones} className="btn btn-secondary mt-5">
            Swap
          </button>
        </div>

        <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Converted Time</p>
          <p className="time-display">{convertedTime}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            {getTimezoneAbbr(fromTimezone)} ({getTimeDifference(fromTimezone)}) → {getTimezoneAbbr(toTimezone)} ({getTimeDifference(toTimezone)})
          </p>
        </div>

        <button onClick={addToFavorites} className="btn btn-primary w-full">
          Add to Favorites
        </button>

        {favorites.length > 0 && (
          <div className="mt-4">
            <h3 className="font-medium mb-2">Favorite Conversions</h3>
            <div className="space-y-2">
              {favorites.map((fav, index) => (
                <div key={index} className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 p-2 rounded">
                  <button
                    onClick={() => loadFavorite(fav)}
                    className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {fav.label}
                  </button>
                  <button
                    onClick={() => removeFromFavorites(index)}
                    className="text-red-500 hover:text-red-700 text-sm"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
