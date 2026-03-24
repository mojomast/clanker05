import { v1 as uuidv1, v4 as uuidv4, v5 as uuidv5 } from 'uuid'

export type UUIDVersion = 'v1' | 'v4' | 'v5'

export interface GeneratedUUID {
  id: string
  value: string
  version: UUIDVersion
  timestamp: Date
}

const UUID_V5_NAMESPACE = '6ba7b810-9dad-11d1-80b4-00c04fd430c8'

export function generateUUID(version: UUIDVersion, namespace?: string, name?: string): string {
  switch (version) {
    case 'v1':
      return uuidv1()
    case 'v4':
      return uuidv4()
    case 'v5':
      return uuidv5(name || 'default', namespace || UUID_V5_NAMESPACE)
    default:
      return uuidv4()
  }
}

export function generateBulkUUIDs(
  version: UUIDVersion,
  count: number,
  namespace?: string,
  name?: string
): string[] {
  const uuids: string[] = []
  for (let i = 0; i < count; i++) {
    const uuidName = version === 'v5' ? `${name || 'default'}-${i}` : undefined
    uuids.push(generateUUID(version, namespace, uuidName))
  }
  return uuids
}

export function validateUUID(uuid: string): { valid: boolean; version: string | null } {
  const regex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  if (!regex.test(uuid)) {
    return { valid: false, version: null }
  }
  
  const versionChar = uuid.charAt(14)
  const versionMap: Record<string, string> = {
    '1': 'v1 (time-based)',
    '2': 'v2 (DCE security)',
    '3': 'v3 (MD5 hash)',
    '4': 'v4 (random)',
    '5': 'v5 (SHA-1 hash)',
  }
  
  return {
    valid: true,
    version: versionMap[versionChar] || `v${versionChar}`,
  }
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text)
}

export function getUUIDVersionDescription(version: UUIDVersion): string {
  const descriptions: Record<UUIDVersion, string> = {
    v1: 'Time-based UUID generated from timestamp and MAC address',
    v4: 'Random UUID - most common for general use',
    v5: 'SHA-1 hash based UUID - deterministic for same namespace/name',
  }
  return descriptions[version]
}
