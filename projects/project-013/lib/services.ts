import { v4 as uuidv4 } from 'uuid'
import { getDb, Service, ServiceStatus } from './db'

export async function getServices(): Promise<Service[]> {
  const db = getDb()
  return db.prepare('SELECT * FROM services ORDER BY name').all() as Service[]
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  const db = getDb()
  const service = db.prepare('SELECT * FROM services WHERE slug = ?').get(slug) as Service | undefined
  return service || null
}

export async function getServiceById(id: string): Promise<Service | null> {
  const db = getDb()
  const service = db.prepare('SELECT * FROM services WHERE id = ?').get(id) as Service | undefined
  return service || null
}

export async function createService(
  name: string,
  slug: string,
  description?: string
): Promise<Service> {
  const db = getDb()
  const id = uuidv4()
  const stmt = db.prepare(
    'INSERT INTO services (id, name, slug, description, status) VALUES (?, ?, ?, ?, ?)'
  )
  stmt.run(id, name, slug, description || null, 'operational')
  return getServiceById(id) as Promise<Service>
}

export async function updateServiceStatus(
  id: string,
  status: ServiceStatus
): Promise<Service | null> {
  const db = getDb()
  db.prepare('UPDATE services SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .run(status, id)
  return getServiceById(id)
}

export async function deleteService(id: string): Promise<void> {
  const db = getDb()
  db.prepare('DELETE FROM incidents WHERE service_id = ?').run(id)
  db.prepare('DELETE FROM subscribers WHERE service_id = ?').run(id)
  db.prepare('DELETE FROM services WHERE id = ?').run(id)
}

export function getStatusCounts(services: Service[]): Record<ServiceStatus, number> {
  const counts: Record<ServiceStatus, number> = {
    operational: 0,
    degraded: 0,
    partial_outage: 0,
    major_outage: 0,
    maintenance: 0,
  }
  services.forEach(s => counts[s.status]++)
  return counts
}

export function getOverallStatus(services: Service[]): ServiceStatus {
  if (services.some(s => s.status === 'major_outage')) return 'major_outage'
  if (services.some(s => s.status === 'partial_outage')) return 'partial_outage'
  if (services.some(s => s.status === 'degraded')) return 'degraded'
  if (services.some(s => s.status === 'maintenance')) return 'maintenance'
  return 'operational'
}
