'use client'

import { useEffect, useState } from 'react'

interface Invoice {
  id: string
  client_name: string
  due_date: string
  status: 'pending' | 'paid' | 'overdue'
}

interface ReminderConfig {
  id: string
  name: string
  daysAfterDue: number
  type: 'first' | 'second' | 'final'
  enabled: boolean
}

interface ReminderScheduleProps {
  invoices: Invoice[]
}

const defaultSchedule: ReminderConfig[] = [
  { id: '1', name: 'First Reminder', daysAfterDue: 1, type: 'first', enabled: true },
  { id: '2', name: 'Second Reminder', daysAfterDue: 7, type: 'second', enabled: true },
  { id: '3', name: 'Final Notice', daysAfterDue: 14, type: 'final', enabled: true },
]

export function ReminderSchedule({ invoices }: ReminderScheduleProps) {
  const [schedule, setSchedule] = useState<ReminderConfig[]>(defaultSchedule)
  const [upcomingReminders, setUpcomingReminders] = useState<Array<{
    invoice: Invoice
    reminder: ReminderConfig
    sendDate: string
  }>>([])

  useEffect(() => {
    const overdue = invoices.filter(i => i.status === 'overdue')
    const upcoming: typeof upcomingReminders = []

    overdue.forEach(invoice => {
      const dueDate = new Date(invoice.due_date)
      schedule.filter(s => s.enabled).forEach(reminder => {
        const sendDate = new Date(dueDate)
        sendDate.setDate(sendDate.getDate() + reminder.daysAfterDue)
        if (sendDate >= new Date()) {
          upcoming.push({
            invoice,
            reminder,
            sendDate: sendDate.toISOString().split('T')[0],
          })
        }
      })
    })

    upcoming.sort((a, b) => new Date(a.sendDate).getTime() - new Date(b.sendDate).getTime())
    setUpcomingReminders(upcoming.slice(0, 10))
  }, [invoices, schedule])

  function toggleReminder(id: string) {
    setSchedule(schedule.map(s => 
      s.id === id ? { ...s, enabled: !s.enabled } : s
    ))
  }

  function updateDaysAfterDue(id: string, days: number) {
    setSchedule(schedule.map(s =>
      s.id === id ? { ...s, daysAfterDue: days } : s
    ))
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Reminder Schedule</h2>
        <div className="space-y-4">
          {schedule.map((reminder) => (
            <div key={reminder.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4">
                <input
                  type="checkbox"
                  checked={reminder.enabled}
                  onChange={() => toggleReminder(reminder.id)}
                  className="w-4 h-4"
                />
                <div>
                  <div className="font-medium">{reminder.name}</div>
                  <div className="text-sm text-gray-500">
                    {reminder.daysAfterDue} day{reminder.daysAfterDue !== 1 ? 's' : ''} after due date
                  </div>
                </div>
              </div>
              <input
                type="number"
                value={reminder.daysAfterDue}
                onChange={(e) => updateDaysAfterDue(reminder.id, parseInt(e.target.value) || 0)}
                className="w-20 border rounded px-2 py-1 text-center"
                min="0"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Upcoming Reminders</h2>
        {upcomingReminders.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No upcoming reminders</p>
        ) : (
          <div className="space-y-2">
            {upcomingReminders.map((item, index) => (
              <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <div>
                  <span className="font-medium">{item.invoice.client_name}</span>
                  <span className="text-gray-500 ml-2">- {item.reminder.name}</span>
                </div>
                <span className="text-sm text-gray-500">{item.sendDate}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-blue-50 rounded-lg p-6">
        <h3 className="font-semibold text-blue-900 mb-2">How it works</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Reminders are automatically sent based on your schedule</li>
          <li>• Each invoice can receive up to 3 reminders (first, second, final)</li>
          <li>• Use the &quot;Send Reminders&quot; button on the dashboard to trigger manually</li>
          <li>• Email templates can be customized in the Email Templates tab</li>
        </ul>
      </div>
    </div>
  )
}
