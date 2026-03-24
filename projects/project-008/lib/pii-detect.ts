export interface PIIMatch {
  id: string
  type: PIIType
  text: string
  startIndex: number
  endIndex: number
  confidence: number
}

export type PIIType = 'ssn' | 'email' | 'phone' | 'credit_card' | 'date' | 'address' | 'name'

interface PIIPattern {
  type: PIIType
  pattern: RegExp
  name: string
  confidence: number
}

const PII_PATTERNS: PIIPattern[] = [
  {
    type: 'ssn',
    pattern: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g,
    name: 'Social Security Number',
    confidence: 0.95,
  },
  {
    type: 'email',
    pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    name: 'Email Address',
    confidence: 0.9,
  },
  {
    type: 'phone',
    pattern: /\b(?:\+?1[-.\s]?)?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}\b/g,
    name: 'Phone Number',
    confidence: 0.85,
  },
  {
    type: 'credit_card',
    pattern: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
    name: 'Credit Card Number',
    confidence: 0.95,
  },
  {
    type: 'date',
    pattern: /\b(?:\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}|\d{4}[-\/]\d{1,2}[-\/]\d{1,2}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[-\s]?\d{1,2},?\s?\d{4})\b/gi,
    name: 'Date',
    confidence: 0.7,
  },
  {
    type: 'address',
    pattern: /\b\d+\s+[A-Za-z]+\s+(?:Street|St|Avenue|Ave|Road|Rd|Lane|Ln|Drive|Dr|Boulevard|Blvd|Way|Court|Ct|Place|Pl)\b/gi,
    name: 'Address',
    confidence: 0.75,
  },
]

export function detectPII(text: string): PIIMatch[] {
  const matches: PIIMatch[] = []

  for (const { type, pattern, name, confidence } of PII_PATTERNS) {
    let match: RegExpExecArray | null
    const regex = new RegExp(pattern.source, pattern.flags)

    while ((match = regex.exec(text)) !== null) {
      const matchText = match[0]
      
      const isDuplicate = matches.some(
        (m) => m.startIndex === match!.index && m.text === matchText
      )
      
      if (!isDuplicate) {
        matches.push({
          id: `${type}-${match.index}`,
          type,
          text: matchText,
          startIndex: match.index,
          endIndex: match.index + matchText.length,
          confidence,
        })
      }
    }
  }

  return matches.sort((a, b) => a.startIndex - b.startIndex)
}

export function getPIITypeName(type: PIIType): string {
  const names: Record<PIIType, string> = {
    ssn: 'Social Security Number',
    email: 'Email Address',
    phone: 'Phone Number',
    credit_card: 'Credit Card Number',
    date: 'Date',
    address: 'Address',
    name: 'Name',
  }
  return names[type]
}

export function getPIITypeColor(type: PIIType): string {
  const colors: Record<PIIType, string> = {
    ssn: 'bg-red-200 border-red-500',
    email: 'bg-blue-200 border-blue-500',
    phone: 'bg-green-200 border-green-500',
    credit_card: 'bg-purple-200 border-purple-500',
    date: 'bg-yellow-200 border-yellow-500',
    address: 'bg-orange-200 border-orange-500',
    name: 'bg-pink-200 border-pink-500',
  }
  return colors[type]
}
