import nodemailer from 'nodemailer'
import db from './db'
import { Abandonment, RecoverySequence } from './forms'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'localhost',
  port: parseInt(process.env.SMTP_PORT || '1025'),
  secure: false,
  auth: process.env.SMTP_USER ? {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  } : undefined
})

export async function sendRecoveryEmail(
  abandonment: Abandonment,
  sequence: RecoverySequence
): Promise<boolean> {
  if (!abandonment.email) return false

  const personalizedBody = sequence.body
    .replace(/\{\{email\}\}/g, abandonment.email)
    .replace(/\{\{name\}\}/g, String(abandonment.data.name || abandonment.email.split('@')[0]))

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@example.com',
      to: abandonment.email,
      subject: sequence.subject,
      html: personalizedBody
    })

    const logStmt = db.prepare(`
      INSERT INTO recovery_logs (id, abandonment_id, sequence_id) 
      VALUES (?, ?, ?)
    `)
    const { v4: uuidv4 } = await import('uuid')
    logStmt.run(uuidv4(), abandonment.id, sequence.id)

    return true
  } catch (error) {
    console.error('Failed to send recovery email:', error)
    return false
  }
}

export async function processRecoveryQueue(): Promise<number> {
  const stmt = db.prepare(`
    SELECT a.*, rs.id as sequence_id, rs.subject, rs.body, rs.delay_hours
    FROM abandonments a
    JOIN recovery_sequences rs ON a.form_id = rs.form_id
    WHERE a.email IS NOT NULL 
      AND a.recovered = 0 
      AND rs.enabled = 1
      AND datetime(a.created_at, '+' || rs.delay_hours || ' hours') <= datetime('now')
      AND NOT EXISTS (
        SELECT 1 FROM recovery_logs rl 
        WHERE rl.abandonment_id = a.id AND rl.sequence_id = rs.id
      )
  `)
  
  const toProcess = stmt.all() as Array<{
    id: string
    form_id: string
    data: string
    email: string
    recovered: number
    recovered_at: string | null
    created_at: string
    sequence_id: string
    subject: string
    body: string
    delay_hours: number
  }>

  let sent = 0
  for (const row of toProcess) {
    const abandonment: Abandonment = {
      ...row,
      data: JSON.parse(row.data)
    }
    const sequence: RecoverySequence = {
      id: row.sequence_id,
      form_id: row.form_id,
      name: '',
      subject: row.subject,
      body: row.body,
      delay_hours: row.delay_hours,
      enabled: 1,
      created_at: ''
    }

    const success = await sendRecoveryEmail(abandonment, sequence)
    if (success) sent++
  }

  return sent
}

export function getRecoveryLogs(abandonmentId: string) {
  const stmt = db.prepare(`
    SELECT rl.*, rs.name as sequence_name, rs.subject
    FROM recovery_logs rl
    JOIN recovery_sequences rs ON rl.sequence_id = rs.id
    WHERE rl.abandonment_id = ?
    ORDER BY rl.sent_at DESC
  `)
  return stmt.all(abandonmentId)
}
