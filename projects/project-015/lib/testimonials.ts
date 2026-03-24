import { v4 as uuidv4 } from 'uuid';
import getDb from './db';

export interface Widget {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface Testimonial {
  id: string;
  widget_id: string;
  name: string;
  email: string | null;
  company: string | null;
  role: string | null;
  content: string;
  rating: number | null;
  video_url: string | null;
  approved: number;
  created_at: string;
}

export function createWidget(name: string): Widget {
  const db = getDb();
  const id = uuidv4();
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const uniqueSlug = `${slug}-${Date.now().toString(36)}`;
  
  const stmt = db.prepare('INSERT INTO widgets (id, name, slug) VALUES (?, ?, ?)');
  stmt.run(id, name, uniqueSlug);
  
  return { id, name, slug: uniqueSlug, created_at: new Date().toISOString() };
}

export function getWidgets(): Widget[] {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM widgets ORDER BY created_at DESC');
  return stmt.all() as Widget[];
}

export function getWidgetBySlug(slug: string): Widget | null {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM widgets WHERE slug = ?');
  return stmt.get(slug) as Widget | null;
}

export function getWidgetById(id: string): Widget | null {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM widgets WHERE id = ?');
  return stmt.get(id) as Widget | null;
}

export function createTestimonial(data: {
  widget_id: string;
  name: string;
  email?: string;
  company?: string;
  role?: string;
  content: string;
  rating?: number;
  video_url?: string;
}): Testimonial {
  const db = getDb();
  const id = uuidv4();
  
  const stmt = db.prepare(`
    INSERT INTO testimonials (id, widget_id, name, email, company, role, content, rating, video_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    id,
    data.widget_id,
    data.name,
    data.email || null,
    data.company || null,
    data.role || null,
    data.content,
    data.rating || null,
    data.video_url || null
  );
  
  return {
    id,
    widget_id: data.widget_id,
    name: data.name,
    email: data.email || null,
    company: data.company || null,
    role: data.role || null,
    content: data.content,
    rating: data.rating || null,
    video_url: data.video_url || null,
    approved: 0,
    created_at: new Date().toISOString(),
  };
}

export function getTestimonials(widgetId: string): Testimonial[] {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM testimonials WHERE widget_id = ? ORDER BY created_at DESC');
  return stmt.all(widgetId) as Testimonial[];
}

export function getApprovedTestimonials(widgetId: string): Testimonial[] {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM testimonials WHERE widget_id = ? AND approved = 1 ORDER BY created_at DESC');
  return stmt.all(widgetId) as Testimonial[];
}

export function approveTestimonial(id: string): void {
  const db = getDb();
  const stmt = db.prepare('UPDATE testimonials SET approved = 1 WHERE id = ?');
  stmt.run(id);
}

export function rejectTestimonial(id: string): void {
  const db = getDb();
  const stmt = db.prepare('UPDATE testimonials SET approved = 0 WHERE id = ?');
  stmt.run(id);
}

export function deleteTestimonial(id: string): void {
  const db = getDb();
  const stmt = db.prepare('DELETE FROM testimonials WHERE id = ?');
  stmt.run(id);
}
