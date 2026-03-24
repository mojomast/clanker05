import { readFile as fsReadFile, writeFile as fsWriteFile, access } from 'fs/promises'
import { constants } from 'fs'
import * as path from 'path'

export type FileFormat = 'markdown' | 'yaml' | 'json'

export interface ParsedContextFile {
  frontmatter: Record<string, unknown> | null
  content: string
  format: FileFormat
}

export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath, constants.F_OK)
    return true
  } catch {
    return false
  }
}

export async function readFile(filePath: string): Promise<string> {
  const absolutePath = path.resolve(filePath)
  return fsReadFile(absolutePath, 'utf-8')
}

export async function writeFile(filePath: string, content: string): Promise<void> {
  const absolutePath = path.resolve(filePath)
  const dir = path.dirname(absolutePath)
  await fsWriteFile(absolutePath, content, 'utf-8')
}

export async function readJsonFile<T>(filePath: string): Promise<T> {
  const content = await readFile(filePath)
  return JSON.parse(content) as T
}

export async function writeJsonFile<T>(filePath: string, data: T): Promise<void> {
  const content = JSON.stringify(data, null, 2)
  await writeFile(filePath, content)
}

export function detectFormat(filePath: string): FileFormat {
  const ext = path.extname(filePath).toLowerCase()
  if (ext === '.md' || ext === '.markdown') return 'markdown'
  if (ext === '.yaml' || ext === '.yml') return 'yaml'
  if (ext === '.json') return 'json'
  return 'markdown'
}

export function parseContextFile(content: string, filePath: string): ParsedContextFile {
  const format = detectFormat(filePath)
  
  if (format === 'markdown') {
    return parseMarkdownWithFrontmatter(content, format)
  }
  
  if (format === 'json') {
    try {
      const parsed = JSON.parse(content)
      return {
        frontmatter: typeof parsed === 'object' && parsed !== null ? parsed : null,
        content,
        format
      }
    } catch {
      return { frontmatter: null, content, format }
    }
  }
  
  if (format === 'yaml') {
    return parseYamlContent(content, format)
  }
  
  return { frontmatter: null, content, format }
}

function parseMarkdownWithFrontmatter(content: string, format: FileFormat): ParsedContextFile {
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/
  const match = content.match(frontmatterRegex)
  
  if (!match) {
    return { frontmatter: null, content, format }
  }
  
  const frontmatterRaw = match[1]
  const bodyContent = match[2]
  const frontmatter = parseYamlFrontmatter(frontmatterRaw)
  
  return {
    frontmatter,
    content: bodyContent,
    format
  }
}

function parseYamlFrontmatter(raw: string): Record<string, unknown> | null {
  const result: Record<string, unknown> = {}
  const lines = raw.split('\n')
  
  for (const line of lines) {
    const colonIndex = line.indexOf(':')
    if (colonIndex === -1) continue
    
    const key = line.slice(0, colonIndex).trim()
    let value: string | string[] = line.slice(colonIndex + 1).trim()
    
    if (value.startsWith('[') && value.endsWith(']')) {
      value = value
        .slice(1, -1)
        .split(',')
        .map(v => v.trim().replace(/^["']|["']$/g, ''))
        .filter(v => v.length > 0)
    } else if (value.startsWith('"') && value.endsWith('"')) {
      value = value.slice(1, -1)
    } else if (value.startsWith("'") && value.endsWith("'")) {
      value = value.slice(1, -1)
    }
    
    if (key.length > 0) {
      result[key] = value
    }
  }
  
  return Object.keys(result).length > 0 ? result : null
}

function parseYamlContent(content: string, format: FileFormat): ParsedContextFile {
  const result: Record<string, unknown> = {}
  const lines = content.split('\n')
  let currentKey: string | null = null
  let currentArray: string[] = []
  
  for (const line of lines) {
    const colonIndex = line.indexOf(':')
    
    if (line.startsWith('  - ') && currentKey) {
      currentArray.push(line.slice(4).trim())
      continue
    }
    
    if (currentKey && currentArray.length > 0) {
      result[currentKey] = currentArray
      currentArray = []
    }
    
    if (colonIndex === -1) {
      currentKey = null
      continue
    }
    
    const key = line.slice(0, colonIndex).trim()
    const value = line.slice(colonIndex + 1).trim()
    
    if (key.length > 0) {
      if (value.length === 0) {
        currentKey = key
        currentArray = []
      } else {
        result[key] = value
        currentKey = null
      }
    }
  }
  
  if (currentKey && currentArray.length > 0) {
    result[currentKey] = currentArray
  }
  
  return {
    frontmatter: Object.keys(result).length > 0 ? result : null,
    content,
    format
  }
}
