'use server'

import { v4 as uuidv4 } from 'uuid'
import { getDb, Incident, IncidentStatus, IncidentUpdate, ServiceStatus } from './db'
import { updateServiceStatus } from './services'

export async function getIncidents(limit = 20): Promise<Incident[]> {
  const db = getDb()
  return db.prepare('SELECT * FROM incidents ORDER BY created_at DESC LIMIT ?').all(limit) as Incident[]
}

export async function getIncidentsByService(serviceId: string): Promise<Incident[]> {
  const db = getDb()
  return db.prepare('SELECT * FROM incidents WHERE service_id = ? ORDER BY created_at DESC')
    .all(serviceId) as Incident[]
}

export async function getIncidentById(id: string): Promise<Incident | null> {
  const db = getDb()
  const incident = db.prepare('SELECT * FROM incidents WHERE id = ?').get(id) as Incident | undefined
  return incident || null
}

export async function createIncident(
  serviceId: string,
  title: string,
  description: string,
  status: IncidentStatus = 'investigating'
): Promise<Incident> {
  const db = getDb()
  const id = uuidv4()
  
  db.prepare(
    'INSERT INTO incidents (id, service_id, title, description, status) VALUES (?, ?, ?, ?, ?)'
  ).run(id, serviceId, title, description, status)

  const serviceStatus = mapIncidentToServiceStatus(status)
  await updateServiceStatus(serviceId, serviceStatus)

  return getIncidentById(id) as Promise<Incident>
}

export async function updateIncident(
  id: string,
  status: IncidentStatus,
  message: string
): Promise<Incident | null> {
  const db = getDb()
  
  db.prepare('UPDATE incidents SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .run(status, id)

  const updateId = uuidv4()
  db.prepare(
    'INSERT INTO incident_updates (id, incident_id, status, message) VALUES (?, ?, ?, ?)'
  ).run(updateId, id, status, message)

  if (status === 'resolved') {
    db.prepare('UPDATE incidents SET resolved_at = CURRENT_TIMESTAMP WHERE id = ?').run(id)
    const incident = await getIncidentById(id)
    if (incident) {
      await updateServiceStatus(incident.service_id, 'operational')
    }
  }

  return getIncidentById(id)
}

export async function getIncidentUpdates(incidentId: string): Promise<IncidentUpdate[]> {
  const db = getDb()
  return db.prepare('SELECT * FROM incident_updates WHERE incident_id = ? ORDER BY created_at DESC')
    .all(incidentId) as IncidentUpdate[]
}

function mapIncidentToServiceStatus(incidentStatus: IncidentStatus): ServiceStatus {
  switch (incidentStatus) {
    case 'investigating':
    case 'identified':
      return 'degraded'
    case 'monitoring':
      return 'partial_outage'
    case 'resolved':
      return 'operational'
    default:
      return 'operational'
  }
}

export async function deleteIncident(id: string): Promise<void> {
  const db = getDb()
  db.prepare('DELETE FROM incident_updates WHERE incident_id = ?').run(id)
  db.prepare('DELETE FROM incidents WHERE id = ?').run(id)
}
