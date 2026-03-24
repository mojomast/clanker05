export function encodeBase64(text: string): string {
  try {
    return btoa(unescape(encodeURIComponent(text)))
  } catch {
    return btoa(text)
  }
}

export function decodeBase64(base64: string): string {
  try {
    return decodeURIComponent(escape(atob(base64)))
  } catch {
    try {
      return atob(base64)
    } catch {
      throw new Error('Invalid Base64 string')
    }
  }
}

export function encodeBase64UrlSafe(text: string): string {
  return encodeBase64(text)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

export function decodeBase64UrlSafe(base64: string): string {
  let normalized = base64.replace(/-/g, '+').replace(/_/g, '/')
  while (normalized.length % 4) {
    normalized += '='
  }
  return decodeBase64(normalized)
}

export function imageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      resolve(result)
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

export function base64ToImage(base64: string): string {
  if (base64.startsWith('data:image')) {
    return base64
  }
  return `data:image/png;base64,${base64}`
}

export function isValidBase64(str: string): boolean {
  if (!str || str.length % 4 !== 0) {
    return false
  }
  const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/
  const urlSafeRegex = /^[A-Za-z0-9_-]*$/
  return base64Regex.test(str) || urlSafeRegex.test(str)
}

export function detectBase64Format(str: string): 'standard' | 'urlSafe' | 'dataUri' | 'invalid' {
  if (str.startsWith('data:')) {
    return 'dataUri'
  }
  const standardRegex = /^[A-Za-z0-9+/]*={0,2}$/
  if (standardRegex.test(str)) {
    return 'standard'
  }
  const urlSafeRegex = /^[A-Za-z0-9_-]*$/
  if (urlSafeRegex.test(str)) {
    return 'urlSafe'
  }
  return 'invalid'
}
