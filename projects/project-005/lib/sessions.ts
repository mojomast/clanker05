'use server'

import { getDb, initDb } from './db'
import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, subDays } from 'date-fns'

export interface Session {
  id: number
  started_at: string
  ended_at: string | null
  duration_minutes: number | null
  task_name: string | null
  status: string
}

export async function startSession(taskName?: string): Promise<Session> {
  await initDb()
  const db = getDb()
  const result = await db.execute({
    sql: 'INSERT INTO sessions (started_at, task_name, status) VALUES (?, ?, ?)',
    args: [new Date().toISOString(), taskName || null, 'active']
  })
  
  return {
    id: Number(result.lastInsertRowid),
    started_at: new Date().toISOString(),
    ended_at: null,
    duration_minutes: null,
    task_name: taskName ?? null,
    status: 'active'
  }
}

export async function endSession(sessionId: number): Promise<Session | null> {
  await initDb()
  const db = getDb()
  const now = new Date()
  
  const sessionResult = await db.execute({
    sql: 'SELECT * FROM sessions WHERE id = ?',
    args: [sessionId]
  })
  
  if (sessionResult.rows.length === 0) return null
  
  const session = sessionResult.rows[0]
  const startedAt = new Date(session.started_at as string)
  const durationMinutes = Math.round((now.getTime() - startedAt.getTime()) / 60000)
  
  await db.execute({
    sql: 'UPDATE sessions SET ended_at = ?, duration_minutes = ?, status = ? WHERE id = ?',
    args: [now.toISOString(), durationMinutes, 'completed', sessionId]
  })
  
  return {
    id: sessionId,
    started_at: session.started_at as string,
    ended_at: now.toISOString(),
    duration_minutes: durationMinutes,
    task_name: session.task_name as string | null,
    status: 'completed'
  }
}

export async function getActiveSession(): Promise<Session | null> {
  await initDb()
  const db = getDb()
  const result = await db.execute({
    sql: 'SELECT * FROM sessions WHERE status = ? ORDER BY started_at DESC LIMIT 1',
    args: ['active']
  })
  
  if (result.rows.length === 0) return null
  
  const row = result.rows[0]
  return {
    id: row.id as number,
    started_at: row.started_at as string,
    ended_at: row.ended_at as string | null,
    duration_minutes: row.duration_minutes as number | null,
    task_name: row.task_name as string | null,
    status: row.status as string
  }
}

export async function getRecentSessions(limit: number = 10): Promise<Session[]> {
  await initDb()
  const db = getDb()
  const result = await db.execute({
    sql: 'SELECT * FROM sessions WHERE status = ? ORDER BY started_at DESC LIMIT ?',
    args: ['completed', limit]
  })
  
  return result.rows.map(row => ({
    id: row.id as number,
    started_at: row.started_at as string,
    ended_at: row.ended_at as string,
    duration_minutes: row.duration_minutes as number,
    task_name: row.task_name as string | null,
    status: row.status as string
  }))
}

export async function getTodayStats(): Promise<{ totalMinutes: number; sessionCount: number }> {
  await initDb()
  const db = getDb()
  const today = new Date()
  const dayStart = startOfDay(today).toISOString()
  const dayEnd = endOfDay(today).toISOString()
  
  const result = await db.execute({
    sql: `SELECT COALESCE(SUM(duration_minutes), 0) as total, COUNT(*) as count 
          FROM sessions 
          WHERE status = ? AND started_at >= ? AND started_at <= ?`,
    args: ['completed', dayStart, dayEnd]
  })
  
  const row = result.rows[0]
  return {
    totalMinutes: row.total as number,
    sessionCount: row.count as number
  }
}

export async function getWeeklyStats(): Promise<Array<{ date: string; minutes: number }>> {
  await initDb()
  const db = getDb()
  const today = new Date()
  const weekStart = startOfWeek(today, { weekStartsOn: 1 })
  const stats: Array<{ date: string; minutes: number }> = []
  
  for (let i = 0; i < 7; i++) {
    const day = new Date(weekStart)
    day.setDate(day.getDate() + i)
    const dayStart = startOfDay(day).toISOString()
    const dayEnd = endOfDay(day).toISOString()
    
    const result = await db.execute({
      sql: `SELECT COALESCE(SUM(duration_minutes), 0) as total 
            FROM sessions 
            WHERE status = ? AND started_at >= ? AND started_at <= ?`,
      args: ['completed', dayStart, dayEnd]
    })
    
    stats.push({
      date: format(day, 'EEE'),
      minutes: result.rows[0].total as number
    })
  }
  
  return stats
}

export async function getTotalStats(): Promise<{ totalHours: number; totalSessions: number; streak: number }> {
  await initDb()
  const db = getDb()
  
  const totalResult = await db.execute({
    sql: `SELECT COALESCE(SUM(duration_minutes), 0) as total_minutes, COUNT(*) as count 
          FROM sessions WHERE status = ?`,
    args: ['completed']
  })
  
  const totalMinutes = totalResult.rows[0].total_minutes as number
  const totalSessions = totalResult.rows[0].count as number
  
  let streak = 0
  for (let i = 0; i < 30; i++) {
    const checkDate = subDays(new Date(), i)
    const dayStart = startOfDay(checkDate).toISOString()
    const dayEnd = endOfDay(checkDate).toISOString()
    
    const dayResult = await db.execute({
      sql: `SELECT COUNT(*) as count FROM sessions WHERE status = ? AND started_at >= ? AND started_at <= ?`,
      args: ['completed', dayStart, dayEnd]
    })
    
    if ((dayResult.rows[0].count as number) > 0) {
      streak++
    } else if (i > 0) {
      break
    }
  }
  
  return {
    totalHours: Math.round(totalMinutes / 60 * 10) / 10,
    totalSessions,
    streak
  }
}
