import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';

const dbPath = path.join(process.cwd(), 'palette.db');
const db = new Database(dbPath);

export interface Palette {
  id: string;
  name: string;
  colors: string;
  created_at: string;
}

export function initDb(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS palettes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      colors TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

initDb();

export function savePalette(name: string, colors: string[]): Palette {
  const id = uuidv4();
  const stmt = db.prepare('INSERT INTO palettes (id, name, colors) VALUES (?, ?, ?)');
  stmt.run(id, name, JSON.stringify(colors));
  return { id, name, colors: JSON.stringify(colors), created_at: new Date().toISOString() };
}

export function getPalettes(): Palette[] {
  const stmt = db.prepare('SELECT * FROM palettes ORDER BY created_at DESC');
  return stmt.all() as Palette[];
}

export function getPalette(id: string): Palette | undefined {
  const stmt = db.prepare('SELECT * FROM palettes WHERE id = ?');
  return stmt.get(id) as Palette | undefined;
}

export function deletePalette(id: string): boolean {
  const stmt = db.prepare('DELETE FROM palettes WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

export function updatePalette(id: string, name: string, colors: string[]): Palette | undefined {
  const stmt = db.prepare('UPDATE palettes SET name = ?, colors = ? WHERE id = ?');
  stmt.run(name, JSON.stringify(colors), id);
  return getPalette(id);
}
