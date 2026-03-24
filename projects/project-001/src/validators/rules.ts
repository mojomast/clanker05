import { ValidationRule, ValidationResult } from './index.js'
import { parseContextFile } from '../utils/files.js'

const SECRET_PATTERNS = [
  /(?:api[_-]?key|apikey)\s*[=:]\s*['"]?[a-zA-Z0-9_\-]{20,}['"]?/gi,
  /(?:secret|token|auth)[_-]?key\s*[=:]\s*['"]?[a-zA-Z0-9_\-]{20,}['"]?/gi,
  /sk-[a-zA-Z0-9]{20,}/g,
  /sk_live_[a-zA-Z0-9]{20,}/g,
  /xox[baprs]-[a-zA-Z0-9\-]{10,}/g,
  /ghp_[a-zA-Z0-9]{36}/g,
  /gho_[a-zA-Z0-9]{36}/g,
  /ghu_[a-zA-Z0-9]{36}/g,
  /ghs_[a-zA-Z0-9]{36}/g,
  /ghr_[a-zA-Z0-9]{36}/g,
  /glpat-[a-zA-Z0-9\-]{20,}/g,
  /AKIA[0-9A-Z]{16}/g,
  /eyJ[a-zA-Z0-9\-_]+\.eyJ[a-zA-Z0-9\-_]+\.[a-zA-Z0-9\-_]+/g,
  /[a-f0-9]{32,64}/gi,
]

const VAGUE_TERMS = [
  'handle errors',
  'write good code',
  'be careful',
  'make sure',
  'ensure that',
  'properly',
  'correctly',
  'appropriately',
  'as needed',
  'if necessary',
  'etc',
  'and so on',
  'things like',
  'stuff',
  'something',
  'anything',
]

export class MCPComplianceRule implements ValidationRule {
  id = 'mcp-compliance'
  name = 'MCP Schema Compliance'
  severity: 'error' = 'error'

  check(content: string, filePath: string): ValidationResult[] {
    const results: ValidationResult[] = []
    const parsed = parseContextFile(content, filePath)
    
    if (!parsed.frontmatter) {
      if (content.includes('mcp:') || content.includes('model_context_protocol')) {
        results.push({
          ruleId: this.id,
          severity: this.severity,
          message: 'MCP configuration found but missing required frontmatter',
          filePath,
          line: 1,
          suggestion: 'Add YAML frontmatter with MCP version and tools configuration'
        })
      }
      return results
    }

    const fm = parsed.frontmatter
    
    if (fm.mcp || fm['mcp-version'] || fm.tools) {
      if (!fm['mcp-version'] && !(fm.mcp && typeof fm.mcp === 'object' && (fm.mcp as Record<string, unknown>).version)) {
        results.push({
          ruleId: this.id,
          severity: this.severity,
          message: 'MCP configuration missing version specification',
          filePath,
          line: 1,
          suggestion: 'Add mcp-version: "1.0" to frontmatter'
        })
      }

      const tools = fm.tools || (fm.mcp && typeof fm.mcp === 'object' ? (fm.mcp as Record<string, unknown>).tools : undefined)
      if (tools && Array.isArray(tools)) {
        for (const tool of tools) {
          if (typeof tool === 'object' && tool !== null) {
            const toolObj = tool as Record<string, unknown>
            if (!toolObj.name && !toolObj.id) {
              results.push({
                ruleId: this.id,
                severity: this.severity,
                message: 'MCP tool definition missing name or id',
                filePath,
                line: 1,
                suggestion: 'Add name or id field to each tool definition'
              })
            }
          }
        }
      }

      const resources = fm.resources || (fm.mcp && typeof fm.mcp === 'object' ? (fm.mcp as Record<string, unknown>).resources : undefined)
      if (resources && Array.isArray(resources)) {
        for (const resource of resources) {
          if (typeof resource === 'object' && resource !== null) {
            const resObj = resource as Record<string, unknown>
            if (!resObj.uri && !resObj.path) {
              results.push({
                ruleId: this.id,
                severity: this.severity,
                message: 'MCP resource definition missing uri or path',
                filePath,
                line: 1,
                suggestion: 'Add uri or path field to each resource definition'
              })
            }
          }
        }
      }
    }

    return results
  }
}

export class FileSizeRule implements ValidationRule {
  id = 'file-size'
  name = 'File Size Check'
  severity: 'warning' = 'warning'
  private maxLines = 500

  check(content: string, filePath: string): ValidationResult[] {
    const lines = content.split('\n')
    const lineCount = lines.length

    if (lineCount > this.maxLines) {
      return [{
        ruleId: this.id,
        severity: this.severity,
        message: `File has ${lineCount} lines, exceeding recommended ${this.maxLines} lines`,
        filePath,
        line: this.maxLines + 1,
        suggestion: 'Consider splitting into multiple context files for better AI comprehension'
      }]
    }

    return []
  }
}

export class ValidPathsRule implements ValidationRule {
  id = 'valid-paths'
  name = 'Valid Path Patterns'
  severity: 'error' = 'error'

  check(content: string, filePath: string): ValidationResult[] {
    const results: ValidationResult[] = []
    const lines = content.split('\n')

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      const lineNum = i + 1

      const pathPatterns = this.extractPathPatterns(line)
      
      for (const pattern of pathPatterns) {
        const validation = this.validateGlobPattern(pattern)
        if (!validation.valid) {
          results.push({
            ruleId: this.id,
            severity: this.severity,
            message: `Invalid glob pattern: "${pattern}" - ${validation.reason}`,
            filePath,
            line: lineNum,
            suggestion: validation.suggestion || 'Fix the glob pattern syntax'
          })
        }
      }

      const bracketMatches = line.match(/\[([^\]]*)\]/g)
      if (bracketMatches) {
        for (const match of bracketMatches) {
          if (match === '[]') {
            results.push({
              ruleId: this.id,
              severity: this.severity,
              message: 'Empty character class in glob pattern',
              filePath,
              line: lineNum,
              suggestion: 'Add characters inside brackets or remove the empty brackets'
            })
          }
        }
      }

      const braceMatches = line.match(/\{([^}]*)\}/g)
      if (braceMatches) {
        for (const match of braceMatches) {
          if (match === '{}') {
            results.push({
              ruleId: this.id,
              severity: this.severity,
              message: 'Empty brace expansion in glob pattern',
              filePath,
              line: lineNum,
              suggestion: 'Add comma-separated patterns inside braces or remove empty braces'
            })
          }
        }
      }
    }

    return results
  }

  private extractPathPatterns(line: string): string[] {
    const patterns: string[] = []
    
    const codeBlockMatch = line.match(/`([^`]+)`/g)
    if (codeBlockMatch) {
      for (const match of codeBlockMatch) {
        const content = match.slice(1, -1)
        if (this.looksLikeGlobPattern(content)) {
          patterns.push(content)
        }
      }
    }

    const pathKeywords = ['path:', 'paths:', 'include:', 'exclude:', 'files:', 'pattern:']
    const lowerLine = line.toLowerCase()
    for (const keyword of pathKeywords) {
      if (lowerLine.includes(keyword)) {
        const afterKeyword = line.slice(line.toLowerCase().indexOf(keyword) + keyword.length).trim()
        const possiblePattern = afterKeyword.split(/[,\s]/)[0].replace(/['"]/g, '')
        if (possiblePattern && this.looksLikeGlobPattern(possiblePattern)) {
          patterns.push(possiblePattern)
        }
      }
    }

    return patterns
  }

  private looksLikeGlobPattern(s: string): boolean {
    return s.includes('*') || s.includes('?') || s.includes('[') || s.includes('{')
  }

  private validateGlobPattern(pattern: string): { valid: boolean; reason?: string; suggestion?: string } {
    try {
      let depth = 0
      for (const char of pattern) {
        if (char === '[') depth++
        if (char === ']') depth--
        if (depth < 0) {
          return { valid: false, reason: 'Unmatched closing bracket', suggestion: 'Check bracket matching' }
        }
      }
      if (depth !== 0) {
        return { valid: false, reason: 'Unclosed bracket', suggestion: 'Close all opening brackets' }
      }

      depth = 0
      for (const char of pattern) {
        if (char === '{') depth++
        if (char === '}') depth--
        if (depth < 0) {
          return { valid: false, reason: 'Unmatched closing brace', suggestion: 'Check brace matching' }
        }
      }
      if (depth !== 0) {
        return { valid: false, reason: 'Unclosed brace', suggestion: 'Close all opening braces' }
      }

      if (pattern.includes('***')) {
        return { valid: false, reason: 'Invalid triple star pattern', suggestion: 'Use ** for recursive glob' }
      }

      return { valid: true }
    } catch {
      return { valid: false, reason: 'Failed to validate pattern' }
    }
  }
}

export class NoSecretsRule implements ValidationRule {
  id = 'no-secrets'
  name = 'No Secrets Detection'
  severity: 'error' = 'error'

  check(content: string, filePath: string): ValidationResult[] {
    const results: ValidationResult[] = []
    const lines = content.split('\n')

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      const lineNum = i + 1

      if (this.isInCodeBlock(content, i)) {
        continue
      }

      for (const pattern of SECRET_PATTERNS) {
        pattern.lastIndex = 0
        const matches = line.matchAll(pattern)
        
        for (const match of matches) {
          if (this.isFalsePositive(line, match[0])) {
            continue
          }

          results.push({
            ruleId: this.id,
            severity: this.severity,
            message: `Potential secret detected: "${this.maskSecret(match[0])}"`,
            filePath,
            line: lineNum,
            suggestion: 'Remove the secret and use environment variables or a secrets manager'
          })
        }
      }
    }

    return this.deduplicateResults(results)
  }

  private isInCodeBlock(content: string, lineIndex: number): boolean {
    const lines = content.split('\n')
    let inCodeBlock = false
    let codeBlockType = ''

    for (let i = 0; i <= lineIndex; i++) {
      const line = lines[i].trim()
      if (line.startsWith('```')) {
        if (!inCodeBlock) {
          inCodeBlock = true
          codeBlockType = line.slice(3).trim().toLowerCase()
        } else if (line === '```' || line.startsWith('```')) {
          inCodeBlock = false
        }
      }
    }

    return inCodeBlock
  }

  private isFalsePositive(line: string, match: string): boolean {
    const lowerLine = line.toLowerCase()
    
    const exampleIndicators = [
      'example',
      'sample',
      'placeholder',
      'xxx',
      'your_key',
      'your-api',
      'your_token',
      '<',
      '>',
      'sk-example',
      'sk_test_example',
    ]

    for (const indicator of exampleIndicators) {
      if (lowerLine.includes(indicator)) {
        return true
      }
    }

    if (/^[a-f0-9]{32,64}$/i.test(match)) {
      const surroundingContext = line.toLowerCase()
      if (surroundingContext.includes('hash') || 
          surroundingContext.includes('commit') ||
          surroundingContext.includes('sha') ||
          surroundingContext.includes('id')) {
        return true
      }
    }

    return false
  }

  private maskSecret(secret: string): string {
    if (secret.length <= 8) {
      return '*'.repeat(secret.length)
    }
    return secret.slice(0, 4) + '*'.repeat(secret.length - 8) + secret.slice(-4)
  }

  private deduplicateResults(results: ValidationResult[]): ValidationResult[] {
    const seen = new Set<string>()
    return results.filter(r => {
      const key = `${r.line}:${r.message}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }
}

export class SpecificityRule implements ValidationRule {
  id = 'specificity'
  name = 'Instruction Specificity'
  severity: 'warning' = 'warning'

  check(content: string, filePath: string): ValidationResult[] {
    const results: ValidationResult[] = []
    const lines = content.split('\n')

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      const lineNum = i + 1
      const lowerLine = line.toLowerCase()

      if (this.isInCodeBlock(content, i) || this.isInComment(line)) {
        continue
      }

      for (const vagueTerm of VAGUE_TERMS) {
        if (lowerLine.includes(vagueTerm)) {
          results.push({
            ruleId: this.id,
            severity: this.severity,
            message: `Vague term "${vagueTerm}" found - instructions should be specific`,
            filePath,
            line: lineNum,
            suggestion: this.getSuggestionForTerm(vagueTerm)
          })
        }
      }

      if (this.hasWeakImperative(line)) {
        results.push({
          ruleId: this.id,
          severity: 'info',
          message: 'Instruction uses weak imperative - consider stronger directive',
          filePath,
          line: lineNum,
          suggestion: 'Use imperative verbs like "must", "always", "never" for clarity'
        })
      }
    }

    return results
  }

  private isInCodeBlock(content: string, lineIndex: number): boolean {
    const lines = content.split('\n')
    let inCodeBlock = false

    for (let i = 0; i <= lineIndex; i++) {
      if (lines[i].trim().startsWith('```')) {
        inCodeBlock = !inCodeBlock
      }
    }

    return inCodeBlock
  }

  private isInComment(line: string): boolean {
    const trimmed = line.trim()
    return trimmed.startsWith('#') || trimmed.startsWith('//') || trimmed.startsWith('/*')
  }

  private hasWeakImperative(line: string): boolean {
    const weakIndicators = [
      /\bmaybe\b/i,
      /\bperhaps\b/i,
      /\bcould\b/i,
      /\bmight\b/i,
      /\btry to\b/i,
      /\bconsider\b/i,
      /\bpossibly\b/i,
    ]

    return weakIndicators.some(pattern => pattern.test(line))
  }

  private getSuggestionForTerm(term: string): string {
    const suggestions: Record<string, string> = {
      'handle errors': 'Specify exact error types and handling strategies (e.g., "Log network errors and retry up to 3 times")',
      'write good code': 'Define specific code quality requirements (e.g., "All functions must have JSDoc comments and unit tests")',
      'be careful': 'Specify the exact concern (e.g., "Avoid mutating global state")',
      'make sure': 'Use imperative form (e.g., "Verify that..." or "Ensure the following...")',
      'ensure that': 'Use direct imperative (e.g., "Verify...", "Check...", "Validate...")',
      'properly': 'Remove or specify the exact behavior expected',
      'correctly': 'Remove or specify the exact behavior expected',
      'appropriately': 'Remove or specify the exact behavior expected',
      'as needed': 'Specify when or under what conditions',
      'if necessary': 'Specify the conditions explicitly',
      'etc': 'List all items explicitly or use "including but not limited to"',
      'and so on': 'List all items explicitly or use a complete enumeration',
      'things like': 'Provide specific examples or a comprehensive list',
      'stuff': 'Use specific technical terms',
      'something': 'Be explicit about what is expected',
      'anything': 'Specify exact scope and boundaries',
    }

    return suggestions[term] || 'Replace with specific, actionable language'
  }
}

export class ConflictRule implements ValidationRule {
  id = 'conflict'
  name = 'Instruction Conflict Detection'
  severity: 'error' = 'error'

  private conflictingPatterns = [
    {
      pattern1: /\balways\b.*\b(use|prefer|choose)\b/i,
      pattern2: /\bnever\b.*\b(use|prefer|choose)\b/i,
      conflict: 'Contradictory "always" and "never" instructions'
    },
    {
      pattern1: /\basync\b.*\bfunction\b/i,
      pattern2: /\bsync\b.*\bfunction\b|\bsynchronous\b/i,
      conflict: 'Mixed async/sync function recommendations'
    },
    {
      pattern1: /\buse\s+(typescript|ts)\b/i,
      pattern2: /\buse\s+(javascript|js)\b/i,
      conflict: 'Conflicting TypeScript vs JavaScript recommendations'
    },
    {
      pattern1: /\buse\s+(tabs)\b/i,
      pattern2: /\buse\s+(spaces)\b/i,
      conflict: 'Conflicting tab vs space indentation preferences'
    },
    {
      pattern1: /\bsemicolons?\s*(required|mandatory|always)/i,
      pattern2: /\bno\s*semicolons?|semicolons?\s*(optional|never|avoid)/i,
      conflict: 'Conflicting semicolon usage rules'
    },
    {
      pattern1: /\bsingle\s*quotes?\b/i,
      pattern2: /\bdouble\s*quotes?\b/i,
      conflict: 'Conflicting quote style preferences'
    },
    {
      pattern1: /\b2\s*spaces?\b|\bindent.*2\b/i,
      pattern2: /\b4\s*spaces?\b|\bindent.*4\b/i,
      conflict: 'Conflicting indentation size preferences'
    },
    {
      pattern1: /\b(e2e|end-to-end)\s*tests?\b/i,
      pattern2: /\bunit\s*tests?\s*only\b|\bskip\s*(e2e|integration)\b/i,
      conflict: 'Conflicting test strategy recommendations'
    },
  ]

  check(content: string, filePath: string): ValidationResult[] {
    const results: ValidationResult[] = []
    const lines = content.split('\n')
    const extractedDirectives: Array<{ line: number; text: string; normalized: string }> = []

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      if (this.isInstructionLine(line)) {
        extractedDirectives.push({
          line: i + 1,
          text: line,
          normalized: this.normalizeInstruction(line)
        })
      }
    }

    for (const { pattern1, pattern2, conflict } of this.conflictingPatterns) {
      const matches1: Array<{ line: number; text: string }> = []
      const matches2: Array<{ line: number; text: string }> = []

      for (const directive of extractedDirectives) {
        if (pattern1.test(directive.text)) {
          matches1.push({ line: directive.line, text: directive.text })
        }
        if (pattern2.test(directive.text)) {
          matches2.push({ line: directive.line, text: directive.text })
        }
      }

      if (matches1.length > 0 && matches2.length > 0) {
        const allMatches = [...matches1, ...matches2].sort((a, b) => a.line - b.line)
        
        results.push({
          ruleId: this.id,
          severity: this.severity,
          message: `${conflict} detected`,
          filePath,
          line: allMatches[0].line,
          suggestion: `Review instructions at lines ${allMatches.map(m => m.line).join(', ')} and resolve the conflict`
        })
      }
    }

    results.push(...this.detectSemanticConflicts(extractedDirectives, filePath))

    return results
  }

  private isInstructionLine(line: string): boolean {
    const trimmed = line.trim()
    if (trimmed.length === 0) return false
    if (trimmed.startsWith('#') || trimmed.startsWith('//')) return true
    if (trimmed.startsWith('-') || trimmed.startsWith('*')) return true
    if (/^\d+\./.test(trimmed)) return true
    return false
  }

  private normalizeInstruction(line: string): string {
    return line
      .toLowerCase()
      .replace(/^[#\-*\d.]\s*/, '')
      .replace(/\s+/g, ' ')
      .trim()
  }

  private detectSemanticConflicts(
    directives: Array<{ line: number; text: string; normalized: string }>,
    filePath: string
  ): ValidationResult[] {
    const results: ValidationResult[] = []

    const enablePatterns = directives.filter(d => 
      /\b(enable|turn on|activate|use)\b.*\b(feature|option|setting)\b/i.test(d.text) ||
      /\b(feature|option)\s*(is|should be)\s*(enabled|on|active)/i.test(d.text)
    )

    const disablePatterns = directives.filter(d =>
      /\b(disable|turn off|deactivate|skip|avoid)\b.*\b(feature|option|setting)\b/i.test(d.text) ||
      /\b(feature|option)\s*(is|should be)\s*(disabled|off|inactive)/i.test(d.text)
    )

    for (const enabled of enablePatterns) {
      for (const disabled of disablePatterns) {
        const enabledFeature = this.extractFeatureName(enabled.normalized)
        const disabledFeature = this.extractFeatureName(disabled.normalized)
        
        if (enabledFeature && disabledFeature && 
            this.areSimilarFeatures(enabledFeature, disabledFeature)) {
          results.push({
            ruleId: this.id,
            severity: this.severity,
            message: `Conflicting enable/disable instructions for "${enabledFeature}"`,
            filePath,
            line: Math.min(enabled.line, disabled.line),
            suggestion: `Review lines ${enabled.line} and ${disabled.line} and ensure consistent feature state`
          })
        }
      }
    }

    return results
  }

  private extractFeatureName(normalized: string): string | null {
    const featureMatch = normalized.match(/\b(feature|option|setting)\s+(\w+)/i)
    if (featureMatch) {
      return featureMatch[2].toLowerCase()
    }
    return null
  }

  private areSimilarFeatures(feat1: string, feat2: string): boolean {
    if (feat1 === feat2) return true
    
    const similarGroups = [
      ['testing', 'tests', 'test'],
      ['logging', 'log', 'logs'],
      ['debug', 'debugging'],
      ['cache', 'caching'],
      ['auth', 'authentication', 'login'],
    ]

    for (const group of similarGroups) {
      if (group.includes(feat1) && group.includes(feat2)) {
        return true
      }
    }

    return false
  }
}

export const defaultRules: ValidationRule[] = [
  new MCPComplianceRule(),
  new FileSizeRule(),
  new ValidPathsRule(),
  new NoSecretsRule(),
  new SpecificityRule(),
  new ConflictRule(),
]

export function getRuleById(id: string): ValidationRule | undefined {
  return defaultRules.find(rule => rule.id === id)
}

export function getRulesBySeverity(severity: 'error' | 'warning' | 'info'): ValidationRule[] {
  return defaultRules.filter(rule => rule.severity === severity)
}
