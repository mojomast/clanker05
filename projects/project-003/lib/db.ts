import { createClient } from '@libsql/client';
import { TeamMember, TeamMemberInput, Handoff, HandoffInput, HandoffStatus } from './types';

const db = createClient({
  url: process.env.TURSO_DATABASE_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN,
});

let initialized = false;

export async function initDb() {
  if (initialized) return;
  
  await db.execute(`
    CREATE TABLE IF NOT EXISTS team_members (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT,
      timezone TEXT NOT NULL,
      working_hours_start TEXT NOT NULL,
      working_hours_end TEXT NOT NULL,
      avatar_url TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
  
  await db.execute(`
    CREATE TABLE IF NOT EXISTS handoffs (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      is_blocking INTEGER DEFAULT 0,
      author_id TEXT NOT NULL,
      recipient_id TEXT,
      status TEXT DEFAULT 'pending',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (author_id) REFERENCES team_members(id),
      FOREIGN KEY (recipient_id) REFERENCES team_members(id)
    )
  `);
  
  initialized = true;
}

export function generateId(): string {
  return `member_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export async function getMembers(): Promise<TeamMember[]> {
  await initDb();
  const result = await db.execute('SELECT * FROM team_members ORDER BY name ASC');
  
  return result.rows.map(row => ({
    id: row.id as string,
    name: row.name as string,
    email: row.email as string | undefined,
    timezone: row.timezone as string,
    workingHoursStart: row.working_hours_start as string,
    workingHoursEnd: row.working_hours_end as string,
    avatarUrl: row.avatar_url as string | undefined,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  }));
}

export async function getMemberById(id: string): Promise<TeamMember | null> {
  await initDb();
  const result = await db.execute({
    sql: 'SELECT * FROM team_members WHERE id = ?',
    args: [id],
  });
  
  if (result.rows.length === 0) return null;
  
  const row = result.rows[0];
  return {
    id: row.id as string,
    name: row.name as string,
    email: row.email as string | undefined,
    timezone: row.timezone as string,
    workingHoursStart: row.working_hours_start as string,
    workingHoursEnd: row.working_hours_end as string,
    avatarUrl: row.avatar_url as string | undefined,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export async function createMember(input: TeamMemberInput): Promise<TeamMember> {
  await initDb();
  const now = new Date().toISOString();
  const id = generateId();
  
  await db.execute({
    sql: `INSERT INTO team_members (id, name, email, timezone, working_hours_start, working_hours_end, avatar_url, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [id, input.name, input.email || null, input.timezone, input.workingHoursStart, input.workingHoursEnd, input.avatarUrl || null, now, now],
  });
  
  return {
    id,
    ...input,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateMember(id: string, input: Partial<TeamMemberInput>): Promise<TeamMember | null> {
  await initDb();
  const existing = await getMemberById(id);
  if (!existing) return null;
  
  const now = new Date().toISOString();
  const updated = { ...existing, ...input, updatedAt: now };
  
  await db.execute({
    sql: `UPDATE team_members SET name = ?, email = ?, timezone = ?, working_hours_start = ?, working_hours_end = ?, avatar_url = ?, updated_at = ? WHERE id = ?`,
    args: [updated.name, updated.email || null, updated.timezone, updated.workingHoursStart, updated.workingHoursEnd, updated.avatarUrl || null, now, id],
  });
  
  return updated;
}

export async function deleteMember(id: string): Promise<boolean> {
  await initDb();
  const result = await db.execute({
    sql: 'DELETE FROM team_members WHERE id = ?',
    args: [id],
  });
  
  return result.rowsAffected > 0;
}

export function generateHandoffId(): string {
  return `handoff_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export async function getHandoffs(status?: HandoffStatus): Promise<Handoff[]> {
  await initDb();
  
  let query = `
    SELECT h.*, 
      m1.name as author_name, m1.email as author_email, m1.timezone as author_timezone,
      m1.working_hours_start as author_working_hours_start, m1.working_hours_end as author_working_hours_end,
      m1.avatar_url as author_avatar_url, m1.created_at as author_created_at, m1.updated_at as author_updated_at,
      m2.id as recipient_id_fk, m2.name as recipient_name, m2.email as recipient_email, m2.timezone as recipient_timezone,
      m2.working_hours_start as recipient_working_hours_start, m2.working_hours_end as recipient_working_hours_end,
      m2.avatar_url as recipient_avatar_url, m2.created_at as recipient_created_at, m2.updated_at as recipient_updated_at
    FROM handoffs h
    LEFT JOIN team_members m1 ON h.author_id = m1.id
    LEFT JOIN team_members m2 ON h.recipient_id = m2.id
  `;
  
  if (status) {
    query += ' WHERE h.status = ? ORDER BY h.created_at DESC';
    const result = await db.execute({ sql: query, args: [status] });
    return result.rows.map(row => mapHandoffRow(row));
  }
  
  query += ' ORDER BY h.created_at DESC';
  const result = await db.execute(query);
  return result.rows.map(row => mapHandoffRow(row));
}

export const getAllHandoffs = getHandoffs;

function mapHandoffRow(row: any): Handoff {
  return {
    id: row.id as string,
    title: row.title as string,
    content: row.content as string,
    isBlocking: row.is_blocking === 1,
    authorId: row.author_id as string,
    recipientId: row.recipient_id as string | undefined,
    status: row.status as HandoffStatus,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    author: {
      id: row.author_id as string,
      name: row.author_name as string,
      email: row.author_email as string | undefined,
      timezone: row.author_timezone as string,
      workingHoursStart: row.author_working_hours_start as string,
      workingHoursEnd: row.author_working_hours_end as string,
      avatarUrl: row.author_avatar_url as string | undefined,
      createdAt: row.author_created_at as string,
      updatedAt: row.author_updated_at as string,
    },
    recipient: row.recipient_id_fk ? {
      id: row.recipient_id_fk as string,
      name: row.recipient_name as string,
      email: row.recipient_email as string | undefined,
      timezone: row.recipient_timezone as string,
      workingHoursStart: row.recipient_working_hours_start as string,
      workingHoursEnd: row.recipient_working_hours_end as string,
      avatarUrl: row.recipient_avatar_url as string | undefined,
      createdAt: row.recipient_created_at as string,
      updatedAt: row.recipient_updated_at as string,
    } : null,
  };
}

export async function getHandoffById(id: string): Promise<Handoff | null> {
  await initDb();
  const result = await db.execute({
    sql: `
      SELECT h.*, 
        m1.name as author_name, m1.email as author_email, m1.timezone as author_timezone,
        m1.working_hours_start as author_working_hours_start, m1.working_hours_end as author_working_hours_end,
        m1.avatar_url as author_avatar_url, m1.created_at as author_created_at, m1.updated_at as author_updated_at,
        m2.id as recipient_id_fk, m2.name as recipient_name, m2.email as recipient_email, m2.timezone as recipient_timezone,
        m2.working_hours_start as recipient_working_hours_start, m2.working_hours_end as recipient_working_hours_end,
        m2.avatar_url as recipient_avatar_url, m2.created_at as recipient_created_at, m2.updated_at as recipient_updated_at
      FROM handoffs h
      LEFT JOIN team_members m1 ON h.author_id = m1.id
      LEFT JOIN team_members m2 ON h.recipient_id = m2.id
      WHERE h.id = ?
    `,
    args: [id],
  });
  
  if (result.rows.length === 0) return null;
  return mapHandoffRow(result.rows[0]);
}

export async function createHandoff(input: HandoffInput): Promise<Handoff> {
  await initDb();
  const now = new Date().toISOString();
  const id = generateHandoffId();
  
  await db.execute({
    sql: `INSERT INTO handoffs (id, title, content, is_blocking, author_id, recipient_id, status, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
    args: [id, input.title, input.content, input.isBlocking ? 1 : 0, input.authorId, input.recipientId || null, now, now],
  });
  
  return (await getHandoffById(id))!;
}

export async function updateHandoffStatus(id: string, status: HandoffStatus): Promise<Handoff | null> {
  await initDb();
  const now = new Date().toISOString();
  
  await db.execute({
    sql: 'UPDATE handoffs SET status = ?, updated_at = ? WHERE id = ?',
    args: [status, now, id],
  });
  
  return getHandoffById(id);
}

export async function deleteHandoff(id: string): Promise<boolean> {
  await initDb();
  const result = await db.execute({
    sql: 'DELETE FROM handoffs WHERE id = ?',
    args: [id],
  });
  
  return result.rowsAffected > 0;
}
