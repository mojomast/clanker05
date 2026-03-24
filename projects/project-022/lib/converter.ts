export interface ConversionResult {
  success: boolean
  interfaces: string
  error?: string
}

export interface ConversionHistoryItem {
  id: string
  timestamp: number
  jsonInput: string
  interfaceName: string
  output: string
}

export function jsonToTypeScript(json: string, interfaceName: string): ConversionResult {
  try {
    const parsed = JSON.parse(json)
    const interfaces: string[] = []
    const mainInterface = generateInterface(parsed, interfaceName, interfaces, new Set())
    
    interfaces.unshift(mainInterface)
    
    return {
      success: true,
      interfaces: interfaces.join('\n\n')
    }
  } catch (e) {
    return {
      success: false,
      interfaces: '',
      error: e instanceof Error ? e.message : 'Failed to parse JSON'
    }
  }
}

function generateInterface(
  obj: unknown,
  name: string,
  interfaces: string[],
  processed: Set<string>
): string {
  if (obj === null) {
    return `type ${name} = null;`
  }

  if (Array.isArray(obj)) {
    return generateArrayInterface(obj, name, interfaces, processed)
  }

  if (typeof obj === 'object') {
    return generateObjectInterface(obj as Record<string, unknown>, name, interfaces, processed)
  }

  return `type ${name} = ${typeof obj};`
}

function generateObjectInterface(
  obj: Record<string, unknown>,
  name: string,
  interfaces: string[],
  processed: Set<string>
): string {
  if (processed.has(name)) {
    return `export interface ${name} { /* circular reference */ }`
  }
  processed.add(name)

  const fields: string[] = []
  
  for (const [key, value] of Object.entries(obj)) {
    const typeName = getTypeName(value, name, key)
    const fieldType = getFieldType(value, typeName, interfaces, processed)
    const sanitizedKey = key.match(/^[a-zA-Z_$][a-zA-Z0-9_$]*$/) ? key : `'${key}'`
    fields.push(`  ${sanitizedKey}: ${fieldType};`)
  }

  return `export interface ${name} {\n${fields.join('\n')}\n}`
}

function generateArrayInterface(
  arr: unknown[],
  name: string,
  interfaces: string[],
  processed: Set<string>
): string {
  if (arr.length === 0) {
    return `export type ${name} = any[];`
  }

  const itemTypes = new Set<string>()
  
  for (const item of arr) {
    const itemType = getFieldType(item, `${name}Item`, interfaces, processed)
    itemTypes.add(itemType)
  }

  const unionType = Array.from(itemTypes).join(' | ')
  return `export type ${name} = (${unionType})[];`
}

function getFieldType(
  value: unknown,
  typeName: string,
  interfaces: string[],
  processed: Set<string>
): string {
  if (value === null) return 'null'
  if (value === undefined) return 'undefined'

  if (Array.isArray(value)) {
    if (value.length === 0) return 'any[]'
    
    const itemTypes = new Set<string>()
    for (const item of value) {
      itemTypes.add(getFieldType(item, `${typeName}Item`, interfaces, processed))
    }
    
    const unionType = Array.from(itemTypes).join(' | ')
    return `(${unionType})[]`
  }

  if (typeof value === 'object') {
    const interfaceStr = generateObjectInterface(
      value as Record<string, unknown>,
      typeName,
      interfaces,
      processed
    )
    if (!processed.has(typeName + '_added')) {
      interfaces.push(interfaceStr)
      processed.add(typeName + '_added')
    }
    return typeName
  }

  if (typeof value === 'string') {
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) return 'string'
    return 'string'
  }

  if (typeof value === 'number') return 'number'
  if (typeof value === 'boolean') return 'boolean'

  return 'any'
}

function getTypeName(value: unknown, parentName: string, key: string): string {
  const capitalizedName = key.charAt(0).toUpperCase() + key.slice(1)
  return `${parentName}${capitalizedName}`
}

export function formatTypeScript(code: string): string {
  return code
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export function downloadTypeScript(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/typescript' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename.endsWith('.ts') ? filename : `${filename}.ts`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
