export interface MatchResult {
  match: string
  index: number
  groups?: string[]
}

export interface RegexResult {
  matches: MatchResult[]
  error: string | null
}

export function testRegex(pattern: string, text: string, flags: string): RegexResult {
  try {
    const regex = new RegExp(pattern, flags)
    const matches: MatchResult[] = []

    if (flags.includes('g')) {
      let match
      while ((match = regex.exec(text)) !== null) {
        const groups = match.slice(1).filter(g => g !== undefined)
        matches.push({
          match: match[0],
          index: match.index,
          groups: groups.length > 0 ? groups : undefined
        })
        if (match[0].length === 0) {
          regex.lastIndex++
        }
      }
    } else {
      const match = regex.exec(text)
      if (match) {
        const groups = match.slice(1).filter(g => g !== undefined)
        matches.push({
          match: match[0],
          index: match.index,
          groups: groups.length > 0 ? groups : undefined
        })
      }
    }

    return { matches, error: null }
  } catch (e) {
    return { matches: [], error: e instanceof Error ? e.message : 'Invalid regex' }
  }
}

export function explainRegex(pattern: string): string[] {
  const explanations: string[] = []
  let i = 0

  while (i < pattern.length) {
    const char = pattern[i]
    const nextChar = pattern[i + 1]

    if (char === '\\') {
      if (nextChar === 'd') {
        explanations.push('\\d: Any digit (0-9)')
        i += 2
      } else if (nextChar === 'D') {
        explanations.push('\\D: Any non-digit')
        i += 2
      } else if (nextChar === 'w') {
        explanations.push('\\w: Any word character (a-z, A-Z, 0-9, _)')
        i += 2
      } else if (nextChar === 'W') {
        explanations.push('\\W: Any non-word character')
        i += 2
      } else if (nextChar === 's') {
        explanations.push('\\s: Any whitespace character')
        i += 2
      } else if (nextChar === 'S') {
        explanations.push('\\S: Any non-whitespace character')
        i += 2
      } else if (nextChar === 'b') {
        explanations.push('\\b: Word boundary')
        i += 2
      } else if (nextChar === 'B') {
        explanations.push('\\B: Non-word boundary')
        i += 2
      } else if (nextChar === 'n') {
        explanations.push('\\n: Newline character')
        i += 2
      } else if (nextChar === 't') {
        explanations.push('\\t: Tab character')
        i += 2
      } else if (nextChar === 'r') {
        explanations.push('\\r: Carriage return')
        i += 2
      } else if (nextChar) {
        explanations.push(`\\${nextChar}: Escaped literal '${nextChar}'`)
        i += 2
      } else {
        explanations.push('\\: Backslash')
        i++
      }
    } else if (char === '.') {
      explanations.push('.: Any character except newline')
      i++
    } else if (char === '^') {
      explanations.push('^: Start of string/line')
      i++
    } else if (char === '$') {
      explanations.push('$: End of string/line')
      i++
    } else if (char === '|') {
      explanations.push('|: OR operator')
      i++
    } else if (char === '*') {
      explanations.push('*: Zero or more of preceding')
      i++
    } else if (char === '+') {
      explanations.push('+: One or more of preceding')
      i++
    } else if (char === '?') {
      explanations.push('?: Zero or one of preceding (optional)')
      i++
    } else if (char === '(' && nextChar === '?') {
      if (pattern[i + 2] === ':') {
        explanations.push('(?:...): Non-capturing group')
        i += 3
      } else if (pattern[i + 2] === '=') {
        explanations.push('(?=...): Positive lookahead')
        i += 3
      } else if (pattern[i + 2] === '!') {
        explanations.push('(?!...): Negative lookahead')
        i += 3
      } else if (pattern[i + 2] === '<') {
        explanations.push('(?<...): Named group or lookbehind')
        i += 3
      } else {
        explanations.push('(?...): Special group')
        i += 2
      }
    } else if (char === '(') {
      explanations.push('( : Start capturing group')
      i++
    } else if (char === ')') {
      explanations.push(') : End capturing group')
      i++
    } else if (char === '[') {
      let end = pattern.indexOf(']', i)
      if (end !== -1) {
        const charClass = pattern.slice(i, end + 1)
        if (charClass[1] === '^') {
          explanations.push(`[^...]: Any character NOT in set: ${charClass.slice(2, -1)}`)
        } else {
          explanations.push(`[...]: Any character in set: ${charClass.slice(1, -1)}`)
        }
        i = end + 1
      } else {
        explanations.push('[ : Start character class')
        i++
      }
    } else if (char === '{') {
      const end = pattern.indexOf('}', i)
      if (end !== -1) {
        const quantifier = pattern.slice(i + 1, end)
        explanations.push(`{${quantifier}}: Exactly ${quantifier} times`)
        i = end + 1
      } else {
        explanations.push('{ : Start quantifier')
        i++
      }
    } else {
      explanations.push(`${char}: Literal '${char}'`)
      i++
    }
  }

  return explanations
}
