import OpenAI from 'openai'

export interface ReviewResult {
  summary: string
  issues: Array<{
    type: 'security' | 'performance' | 'bug' | 'style' | 'suggestion'
    severity: 'critical' | 'high' | 'medium' | 'low'
    message: string
    line?: number
    suggestion: string
  }>
  improvements: string[]
  overallScore: number
}

export interface PatternMatch {
  id: string
  name: string
  description: string
  severity: 'critical' | 'high' | 'medium' | 'low'
  line: number
  match: string
  suggestion: string
  category: 'security' | 'performance' | 'bug' | 'style' | 'best-practice'
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
})

export async function reviewWithAI(diff: string, patternMatches: PatternMatch[]): Promise<ReviewResult> {
  if (!process.env.OPENAI_API_KEY) {
    return generateLocalReview(diff, patternMatches)
  }

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are an expert code reviewer. Analyze the provided diff and give:
1. A brief summary of the changes
2. Issues found (security, performance, bugs, style)
3. Suggested improvements
4. An overall code quality score (0-100)

Respond in JSON format:
{
  "summary": "brief summary",
  "issues": [{ "type": "security|performance|bug|style|suggestion", "severity": "critical|high|medium|low", "message": "description", "line": number, "suggestion": "how to fix" }],
  "improvements": ["suggestion1", "suggestion2"],
  "overallScore": 85
}`,
        },
        {
          role: 'user',
          content: `Review this code diff:\n\n${diff}\n\nPattern-based issues found:\n${JSON.stringify(patternMatches, null, 2)}`,
        },
      ],
      temperature: 0.3,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    })

    const content = response.choices[0]?.message?.content
    if (content) {
      return JSON.parse(content) as ReviewResult
    }
  } catch (error) {
    console.error('OpenAI API error:', error)
  }

  return generateLocalReview(diff, patternMatches)
}

function generateLocalReview(diff: string, patternMatches: PatternMatch[]): ReviewResult {
  const lines = diff.split('\n')
  const addedLines = lines.filter(l => l.startsWith('+') && !l.startsWith('+++')).length
  const removedLines = lines.filter(l => l.startsWith('-') && !l.startsWith('---')).length

  const issues = patternMatches.map(match => ({
    type: match.category as ReviewResult['issues'][0]['type'],
    severity: match.severity,
    message: `${match.name}: ${match.description}`,
    line: match.line,
    suggestion: match.suggestion,
  }))

  const criticalCount = issues.filter(i => i.severity === 'critical').length
  const highCount = issues.filter(i => i.severity === 'high').length
  const mediumCount = issues.filter(i => i.severity === 'medium').length

  let overallScore = 100
  overallScore -= criticalCount * 25
  overallScore -= highCount * 15
  overallScore -= mediumCount * 5
  overallScore = Math.max(0, Math.min(100, overallScore))

  const improvements: string[] = []
  
  if (addedLines > 100) {
    improvements.push('Consider breaking this large change into smaller, focused PRs')
  }

  if (!diff.includes('test') && addedLines > 20) {
    improvements.push('Consider adding tests for the new code')
  }

  if (!diff.includes('TODO') && !diff.includes('FIXME')) {
    improvements.push('Code appears clean - good job documenting any remaining work')
  }

  if (issues.some(i => i.type === 'security')) {
    improvements.push('Address security issues before merging')
  }

  if (issues.some(i => i.type === 'performance')) {
    improvements.push('Review performance implications of the changes')
  }

  return {
    summary: `Changes: +${addedLines} lines added, -${removedLines} lines removed. Found ${issues.length} potential issues.`,
    issues,
    improvements,
    overallScore,
  }
}
