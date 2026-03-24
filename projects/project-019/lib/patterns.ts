export interface Pattern {
  id: string
  name: string
  description: string
  severity: 'critical' | 'high' | 'medium' | 'low'
  pattern: RegExp
  suggestion: string
  category: 'security' | 'performance' | 'bug' | 'style' | 'best-practice'
}

export const securityPatterns: Pattern[] = [
  {
    id: 'hardcoded-secret',
    name: 'Hardcoded Secret',
    description: 'Potential hardcoded secret or API key detected',
    severity: 'critical',
    pattern: /(api[_-]?key|secret|password|token|auth)\s*[=:]\s*['"][^'"]{10,}['"]/gi,
    suggestion: 'Move secrets to environment variables. Use process.env.SECRET_NAME instead.',
    category: 'security',
  },
  {
    id: 'sql-injection',
    name: 'SQL Injection Risk',
    description: 'Potential SQL injection vulnerability',
    severity: 'critical',
    pattern: /(query|execute)\s*\(\s*[`'"]\s*(SELECT|INSERT|UPDATE|DELETE).*\$\{/gi,
    suggestion: 'Use parameterized queries or an ORM to prevent SQL injection.',
    category: 'security',
  },
  {
    id: 'eval-usage',
    name: 'eval() Usage',
    description: 'Use of eval() is dangerous',
    severity: 'critical',
    pattern: /\beval\s*\(/g,
    suggestion: 'Avoid eval() - it can execute arbitrary code. Use JSON.parse() or safer alternatives.',
    category: 'security',
  },
  {
    id: 'innerhtml',
    name: 'innerHTML Usage',
    description: 'Direct innerHTML assignment can lead to XSS',
    severity: 'high',
    pattern: /\.innerHTML\s*=\s*/g,
    suggestion: 'Use textContent or sanitization library to prevent XSS attacks.',
    category: 'security',
  },
  {
    id: 'dangerouslySetInnerHTML',
    name: 'dangerouslySetInnerHTML',
    description: 'React dangerouslySetInnerHTML can cause XSS',
    severity: 'high',
    pattern: /dangerouslySetInnerHTML/g,
    suggestion: 'Ensure content is sanitized before using dangerouslySetInnerHTML.',
    category: 'security',
  },
  {
    id: 'http-url',
    name: 'HTTP URL',
    description: 'Insecure HTTP URL detected',
    severity: 'medium',
    pattern: /http:\/\/(?!localhost|127\.0\.0\.1)/g,
    suggestion: 'Use HTTPS for secure communication.',
    category: 'security',
  },
]

export const performancePatterns: Pattern[] = [
  {
    id: 'sync-fs',
    name: 'Synchronous File Operations',
    description: 'Synchronous file operations block the event loop',
    severity: 'medium',
    pattern: /fs\.(readFileSync|writeFileSync|existsSync|mkdirSync)/g,
    suggestion: 'Use asynchronous fs.promises or fs.readFile for better performance.',
    category: 'performance',
  },
  {
    id: 'console-log',
    name: 'Console.log in Production',
    description: 'Console statements should be removed in production',
    severity: 'low',
    pattern: /console\.(log|debug|info)\(/g,
    suggestion: 'Remove console.log statements or use a proper logging library.',
    category: 'performance',
  },
  {
    id: 'large-bundle',
    name: 'Large Import',
    description: 'Importing entire library instead of specific modules',
    severity: 'medium',
    pattern: /import\s+\*\s+as\s+\w+\s+from\s+['"]lodash['"]/g,
    suggestion: 'Import specific functions: import { debounce } from "lodash-es"',
    category: 'performance',
  },
]

export const bugPatterns: Pattern[] = [
  {
    id: 'uncaught-promise',
    name: 'Unhandled Promise',
    description: 'Promise without catch handling',
    severity: 'high',
    pattern: /\.then\s*\([^)]*\)\s*(?!\.catch)/g,
    suggestion: 'Add .catch() handler or use async/await with try-catch.',
    category: 'bug',
  },
  {
    id: 'assignment-in-condition',
    name: 'Assignment in Condition',
    description: 'Assignment in conditional can be a bug',
    severity: 'medium',
    pattern: /if\s*\([^)]*[^=!<>]=[^=][^)]*\)/g,
    suggestion: 'Did you mean ===? Assignment in conditions can be unintentional.',
    category: 'bug',
  },
  {
    id: 'missing-await',
    name: 'Missing Await',
    description: 'Async function call without await',
    severity: 'medium',
    pattern: /(?:const|let|var)\s+\w+\s*=\s*\w+\s*\([^)]*\)\s*;?\s*(?!await|\.then|\.catch)/g,
    suggestion: 'Consider adding await if this returns a Promise.',
    category: 'bug',
  },
]

export const stylePatterns: Pattern[] = [
  {
    id: 'var-keyword',
    name: 'var Keyword',
    description: 'Use const or let instead of var',
    severity: 'low',
    pattern: /\bvar\s+\w+/g,
    suggestion: 'Use const for constants, let for variables that reassign.',
    category: 'style',
  },
  {
    id: 'equality',
    name: 'Loose Equality',
    description: 'Use strict equality',
    severity: 'low',
    pattern: /[^=!]==[^=]/g,
    suggestion: 'Use === or !== for type-safe comparison.',
    category: 'style',
  },
]

export const allPatterns: Pattern[] = [
  ...securityPatterns,
  ...performancePatterns,
  ...bugPatterns,
  ...stylePatterns,
]

export function findPatterns(code: string): Array<Pattern & { line: number; match: string }> {
  const results: Array<Pattern & { line: number; match: string }> = []
  const lines = code.split('\n')

  for (const pattern of allPatterns) {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      const matches = line.match(pattern.pattern)
      if (matches) {
        results.push({
          ...pattern,
          line: i + 1,
          match: matches[0],
        })
      }
    }
  }

  return results
}

export function getSeverityColor(severity: Pattern['severity']): string {
  switch (severity) {
    case 'critical':
      return 'bg-red-100 text-red-800 border-red-200'
    case 'high':
      return 'bg-orange-100 text-orange-800 border-orange-200'
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    case 'low':
      return 'bg-blue-100 text-blue-800 border-blue-200'
  }
}

export function getCategoryIcon(category: Pattern['category']): string {
  switch (category) {
    case 'security':
      return '🔒'
    case 'performance':
      return '⚡'
    case 'bug':
      return '🐛'
    case 'style':
      return '🎨'
    case 'best-practice':
      return '✨'
  }
}
