import { readFile, detectFormat, parseContextFile } from '../utils/files.js'
import {
  MCPComplianceRule,
  FileSizeRule,
  ValidPathsRule,
  NoSecretsRule,
  SpecificityRule,
  ConflictRule,
  defaultRules,
  getRuleById,
  getRulesBySeverity,
} from './rules.js'

export interface ValidationResult {
  ruleId: string
  severity: 'error' | 'warning' | 'info'
  message: string
  filePath: string
  line?: number
  column?: number
  suggestion?: string
}

export interface ValidationRule {
  id: string
  name: string
  severity: 'error' | 'warning' | 'info'
  check(content: string, filePath: string): ValidationResult[]
}

export interface ValidationSummary {
  filePath: string
  totalIssues: number
  errors: number
  warnings: number
  info: number
  results: ValidationResult[]
  passed: boolean
}

export { 
  MCPComplianceRule,
  FileSizeRule,
  ValidPathsRule,
  NoSecretsRule,
  SpecificityRule,
  ConflictRule,
  defaultRules,
  getRuleById,
  getRulesBySeverity,
}

export class ValidationEngine {
  private rules: Map<string, ValidationRule> = new Map()

  constructor(rules?: ValidationRule[]) {
    const rulesToUse = rules || defaultRules
    for (const rule of rulesToUse) {
      this.rules.set(rule.id, rule)
    }
  }

  addRule(rule: ValidationRule): void {
    this.rules.set(rule.id, rule)
  }

  removeRule(ruleId: string): boolean {
    return this.rules.delete(ruleId)
  }

  getRule(ruleId: string): ValidationRule | undefined {
    return this.rules.get(ruleId)
  }

  getAllRules(): ValidationRule[] {
    return Array.from(this.rules.values())
  }

  async validateFile(filePath: string, ruleIds?: string[]): Promise<ValidationSummary> {
    const content = await readFile(filePath)
    return this.validateContent(content, filePath, ruleIds)
  }

  validateContent(content: string, filePath: string, ruleIds?: string[]): ValidationSummary {
    const rulesToRun = ruleIds 
      ? ruleIds.map(id => this.rules.get(id)).filter((r): r is ValidationRule => r !== undefined)
      : this.getAllRules()

    const results: ValidationResult[] = []

    for (const rule of rulesToRun) {
      try {
        const ruleResults = rule.check(content, filePath)
        results.push(...ruleResults)
      } catch (error) {
        results.push({
          ruleId: 'engine',
          severity: 'error',
          message: `Rule "${rule.name}" failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          filePath,
          line: 1,
        })
      }
    }

    const errors = results.filter(r => r.severity === 'error').length
    const warnings = results.filter(r => r.severity === 'warning').length
    const info = results.filter(r => r.severity === 'info').length

    return {
      filePath,
      totalIssues: results.length,
      errors,
      warnings,
      info,
      results: results.sort((a, b) => {
        const severityOrder = { error: 0, warning: 1, info: 2 }
        const severityDiff = severityOrder[a.severity] - severityOrder[b.severity]
        if (severityDiff !== 0) return severityDiff
        return (a.line || 0) - (b.line || 0)
      }),
      passed: errors === 0,
    }
  }

  async runValidation(
    file: string | { path: string; content?: string },
    rules?: string[]
  ): Promise<ValidationResult[]> {
    let content: string
    let filePath: string

    if (typeof file === 'string') {
      filePath = file
      content = await readFile(file)
    } else {
      filePath = file.path
      content = file.content ?? await readFile(file.path)
    }

    const summary = this.validateContent(content, filePath, rules)
    return summary.results
  }

  async validateMultiple(
    filePaths: string[],
    ruleIds?: string[]
  ): Promise<Map<string, ValidationSummary>> {
    const results = new Map<string, ValidationSummary>()

    await Promise.all(
      filePaths.map(async (filePath) => {
        try {
          const summary = await this.validateFile(filePath, ruleIds)
          results.set(filePath, summary)
        } catch (error) {
          results.set(filePath, {
            filePath,
            totalIssues: 1,
            errors: 1,
            warnings: 0,
            info: 0,
            results: [{
              ruleId: 'engine',
              severity: 'error',
              message: `Failed to validate file: ${error instanceof Error ? error.message : 'Unknown error'}`,
              filePath,
            }],
            passed: false,
          })
        }
      })
    )

    return results
  }

  formatResults(results: ValidationResult[], format: 'text' | 'json' = 'text'): string {
    if (format === 'json') {
      return JSON.stringify(results, null, 2)
    }

    const lines: string[] = []

    for (const result of results) {
      const location = result.line 
        ? `${result.filePath}:${result.line}` 
        : result.filePath
      
      const severity = result.severity.toUpperCase().padEnd(7)
      const ruleId = `[${result.ruleId}]`
      
      lines.push(`${severity} ${ruleId} ${location}`)
      lines.push(`  ${result.message}`)
      
      if (result.suggestion) {
        lines.push(`  Suggestion: ${result.suggestion}`)
      }
      
      lines.push('')
    }

    return lines.join('\n')
  }

  getSummaryText(summary: ValidationSummary): string {
    const status = summary.passed ? '✓ PASSED' : '✗ FAILED'
    const lines = [
      `${status} ${summary.filePath}`,
      `  Errors: ${summary.errors}`,
      `  Warnings: ${summary.warnings}`,
      `  Info: ${summary.info}`,
      `  Total issues: ${summary.totalIssues}`,
    ]
    return lines.join('\n')
  }
}

export function createEngine(rules?: ValidationRule[]): ValidationEngine {
  return new ValidationEngine(rules)
}

export function validate(content: string, filePath: string, ruleIds?: string[]): ValidationResult[] {
  const engine = new ValidationEngine()
  return engine.validateContent(content, filePath, ruleIds).results
}

export async function validateFile(filePath: string, ruleIds?: string[]): Promise<ValidationResult[]> {
  const engine = new ValidationEngine()
  const summary = await engine.validateFile(filePath, ruleIds)
  return summary.results
}
