import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'qrcodes.db');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS qr_codes (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    content TEXT NOT NULL,
    name TEXT,
    foreground_color TEXT DEFAULT '#000000',
    background_color TEXT DEFAULT '#FFFFFF',
    size INTEGER DEFAULT 256,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    scan_count INTEGER DEFAULT 0
  )
`);

export interface QRCode {
  id: string;
  type: 'url' | 'text' | 'vcard' | 'wifi';
  content: string;
  name: string | null;
  foreground_color: string;
  background_color: string;
  size: number;
  created_at: string;
  scan_count: number;
}

export function createQRCode(qrCode: Omit<QRCode, 'created_at' | 'scan_count'>): QRCode {
  const stmt = db.prepare(`
    INSERT INTO qr_codes (id, type, content, name, foreground_color, background_color, size)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    qrCode.id,
    qrCode.type,
    qrCode.content,
    qrCode.name || null,
    qrCode.foreground_color,
    qrCode.background_color,
    qrCode.size
  );
  return getQRCodeById(qrCode.id)!;
}

export function getQRCodeById(id: string): QRCode | undefined {
  const stmt = db.prepare('SELECT * FROM qr_codes WHERE id = ?');
  return stmt.get(id) as QRCode | undefined;
}

export function getAllQRCodes(): QRCode[] {
  const stmt = db.prepare('SELECT * FROM qr_codes ORDER BY created_at DESC');
  return stmt.all() as QRCode[];
}

export function deleteQRCode(id: string): boolean {
  const stmt = db.prepare('DELETE FROM qr_codes WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

export function incrementScanCount(id: string): void {
  const stmt = db.prepare('UPDATE qr_codes SET scan_count = scan_count + 1 WHERE id = ?');
  stmt.run(id);
}

export { db };
