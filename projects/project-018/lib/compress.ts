export interface CompressionOptions {
  removeComments: boolean
  removeWhitespace: boolean
  summarizeFunctions: boolean
  language: string
  maxFunctionLines: number
}

export interface CompressionResult {
  compressed: string
  stats: {
    originalLines: number
    compressedLines: number
    functionsSummarized: number
    commentsRemoved: number
  }
}

const LANGUAGE_CONFIGS: Record<string, { 
  commentPatterns: RegExp[]
  stringPatterns: RegExp[]
}> = {
  javascript: {
    commentPatterns: [/\/\/.*$/gm, /\/\*[\s\S]*?\*\//g],
    stringPatterns: [/"(?:[^"\\]|\\.)*"/g, /'(?:[^'\\]|\\.)*'/g, /`(?:[^`\\]|\\.)*`/g]
  },
  typescript: {
    commentPatterns: [/\/\/.*$/gm, /\/\*[\s\S]*?\*\//g],
    stringPatterns: [/"(?:[^"\\]|\\.)*"/g, /'(?:[^'\\]|\\.)*'/g, /`(?:[^`\\]|\\.)*`/g]
  },
  python: {
    commentPatterns: [/#.*$/gm, /'''[\s\S]*?'''/g, /"""[\s\S]*?"""/g],
    stringPatterns: [/"(?:[^"\\]|\\.)*"/g, /'(?:[^'\\]|\\.)*'/g, /"""[\s\S]*?"""/g, /'''[\s\S]*?'''/g]
  },
  java: {
    commentPatterns: [/\/\/.*$/gm, /\/\*[\s\S]*?\*\//g],
    stringPatterns: [/"(?:[^"\\]|\\.)*"/g]
  },
  c: {
    commentPatterns: [/\/\/.*$/gm, /\/\*[\s\S]*?\*\//g],
    stringPatterns: [/"(?:[^"\\]|\\.)*"/g]
  },
  cpp: {
    commentPatterns: [/\/\/.*$/gm, /\/\*[\s\S]*?\*\//g],
    stringPatterns: [/"(?:[^"\\]|\\.)*"/g]
  },
  go: {
    commentPatterns: [/\/\/.*$/gm, /\/\*[\s\S]*?\*\//g],
    stringPatterns: [/"(?:[^"\\]|\\.)*"/g, /`[^`]*`/g]
  },
  rust: {
    commentPatterns: [/\/\/.*$/gm, /\/\*[\s\S]*?\*\//g, /\/\/!.*$/gm],
    stringPatterns: [/"(?:[^"\\]|\\.)*"/g, /r#"[\s\S]*?"#/g]
  },
  ruby: {
    commentPatterns: [/#.*$/gm, /=begin[\s\S]*?=end/g],
    stringPatterns: [/"(?:[^"\\]|\\.)*"/g, /'(?:[^'\\]|\\.)*'/g]
  },
  php: {
    commentPatterns: [/\/\/.*$/gm, /\/\*[\s\S]*?\*\//g, /#.*$/gm],
    stringPatterns: [/"(?:[^"\\]|\\.)*"/g, /'(?:[^'\\]|\\.)*'/g]
  },
  css: {
    commentPatterns: [/\/\*[\s\S]*?\*\//g],
    stringPatterns: [/"(?:[^"\\]|\\.)*"/g, /'(?:[^'\\]|\\.)*'/g]
  },
  html: {
    commentPatterns: [/<!--[\s\S]*?-->/g],
    stringPatterns: [/"(?:[^"\\]|\\.)*"/g, /'(?:[^'\\]|\\.)*'/g]
  },
  sql: {
    commentPatterns: [/--.*$/gm, /\/\*[\s\S]*?\*\//g],
    stringPatterns: [/'(?:[^'\\]|\\.)*'/g]
  },
  shell: {
    commentPatterns: [/#.*$/gm],
    stringPatterns: [/"(?:[^"\\]|\\.)*"/g, /'(?:[^'\\]|\\.)*'/g]
  },
  default: {
    commentPatterns: [/\/\/.*$/gm, /\/\*[\s\S]*?\*\//g, /#.*$/gm],
    stringPatterns: [/"(?:[^"\\]|\\.)*"/g, /'(?:[^'\\]|\\.)*'/g]
  }
}

function detectLanguage(code: string): string {
  if (/^\s*<(!DOCTYPE|html|[\w]+)[\s>]/im.test(code)) return 'html'
  if (/^\s*(import|from)\s+[\w.]+\s*(import)?/m.test(code) || /def\s+\w+\s*\(/.test(code)) return 'python'
  if (/<\?php/.test(code)) return 'php'
  if (/func\s+\w+\s*\(/.test(code)) return 'go'
  if (/fn\s+\w+\s*[<(]/.test(code)) return 'rust'
  if (/class\s+\w+.*extends|^import\s+java\./m.test(code)) return 'java'
  if (/@interface|:\s*string|:s*number|:s*boolean/.test(code) || /\.tsx?$/.test('')) return 'typescript'
  if (/const\s+\w+\s*=|let\s+\w+\s*=|function\s+\w+/.test(code)) return 'javascript'
  return 'default'
}

function protectStrings(code: string, language: string): { protected: string; strings: string[] } {
  const config = LANGUAGE_CONFIGS[language] || LANGUAGE_CONFIGS.default
  const strings: string[] = []
  let protectedCode = code
  let placeholderIndex = 0

  for (const pattern of config.stringPatterns) {
    protectedCode = protectedCode.replace(pattern, (match) => {
      strings.push(match)
      return `__STRING_PLACEHOLDER_${placeholderIndex++}__`
    })
  }

  return { protected: protectedCode, strings }
}

function restoreStrings(code: string, strings: string[]): string {
  let restored = code
  strings.forEach((str, index) => {
    restored = restored.replace(`__STRING_PLACEHOLDER_${index}__`, str)
  })
  return restored
}

function removeComments(code: string, language: string): { code: string; count: number } {
  const config = LANGUAGE_CONFIGS[language] || LANGUAGE_CONFIGS.default
  let count = 0
  let result = code

  for (const pattern of config.commentPatterns) {
    const matches = result.match(pattern)
    if (matches) {
      count += matches.length
    }
    result = result.replace(pattern, '')
  }

  return { code: result, count }
}

function removeWhitespace(code: string): string {
  const lines = code.split('\n')
  const processed = lines
    .map(line => line.trimEnd())
    .filter((line, index, arr) => {
      if (line.trim() === '') {
        const prevLine = arr[index - 1]
        const nextLine = arr[index + 1]
        return prevLine?.trim() !== '' || nextLine?.trim() !== ''
      }
      return true
    })
    .map(line => {
      return line.replace(/\s{2,}/g, ' ')
    })
  
  return processed.join('\n').replace(/\n{3,}/g, '\n\n')
}

function summarizeFunctions(code: string, maxLines: number): { code: string; count: number } {
  let count = 0
  
  const functionPattern = /((?:export\s+)?(?:async\s+)?function\s+(\w+)\s*\([^)]*\)\s*(?::\s*[\w<>\[\],\s]+)?\s*\{)|((?:const|let|var)\s+(\w+)\s*=\s*(?:async\s+)?(?:\([^)]*\)|[^=])\s*=>\s*\{)/g
  
  let result = code
  const replacements: { start: number; end: number; summary: string }[] = []
  
  let match
  while ((match = functionPattern.exec(code)) !== null) {
    const start = match.index
    const fnName = match[2] || match[4] || 'anonymous'
    
    let braceCount = 0
    let end = start
    let started = false
    
    for (let i = start; i < code.length; i++) {
      if (code[i] === '{') {
        braceCount++
        started = true
      } else if (code[i] === '}') {
        braceCount--
        if (started && braceCount === 0) {
          end = i + 1
          break
        }
      }
    }
    
    const functionBody = code.slice(start, end)
    const lines = functionBody.split('\n')
    
    if (lines.length > maxLines) {
      const returnType = functionBody.match(/\)\s*:\s*([\w<>\[\],\s]+)\s*\{/)?.[1]
      const params = match[0].match(/\(([^)]*)\)/)?.[1] || ''
      
      const signature = match[0].includes('=>')
        ? `const ${fnName} = (${params}) => { ... }`
        : `function ${fnName}(${params})${returnType ? `: ${returnType}` : ''} { ... }`
      
      const summary = `// [SUMMARIZED] ${signature} // ${lines.length} lines compressed`
      replacements.push({ start, end, summary })
      count++
    }
  }
  
  for (let i = replacements.length - 1; i >= 0; i--) {
    const { start, end, summary } = replacements[i]
    result = result.slice(0, start) + summary + result.slice(end)
  }
  
  return { code: result, count }
}

export function compressCode(code: string, options: CompressionOptions): CompressionResult {
  const originalLines = code.split('\n').length
  let processed = code
  let commentsRemoved = 0
  let functionsSummarized = 0
  
  const language = options.language === 'auto' ? detectLanguage(code) : options.language
  
  const { protected, strings } = protectStrings(processed, language)
  processed = protected
  
  if (options.removeComments) {
    const result = removeComments(processed, language)
    processed = result.code
    commentsRemoved = result.count
  }
  
  processed = restoreStrings(processed, strings)
  
  if (options.removeWhitespace) {
    processed = removeWhitespace(processed)
  }
  
  if (options.summarizeFunctions) {
    const result = summarizeFunctions(processed, options.maxFunctionLines)
    processed = result.code
    functionsSummarized = result.count
  }
  
  processed = processed.trim()
  
  const compressedLines = processed.split('\n').length
  
  return {
    compressed: processed,
    stats: {
      originalLines,
      compressedLines,
      functionsSummarized,
      commentsRemoved
    }
  }
}
